"""Independent MusicXML and Scripton rendering, shared SoundFont.
Raw Music21 MIDI is kept; normalized piano MIDI isolates pitch/time from expression.
No changes to importer or language. Outputs stay in CI artifacts.
"""
import json, pathlib, subprocess, sys, tempfile, hashlib, wave
import urllib.request, urllib.parse, zipfile, io, xml.etree.ElementTree as ET
from fractions import Fraction
from collections import Counter, defaultdict
from scipy.optimize import linear_sum_assignment
import music21 as m
import mido
import numpy as np
import verovio, base64, os, shutil

OUT=pathlib.Path('audio-results');OUT.mkdir(exist_ok=True)
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
BASE='https://raw.githubusercontent.com/'
M='musetrainer/library/9128876f6164d96997c877a2be843349a32bdabb/scores/'
CASES=[
 ('bach',M+'Prelude_I_in_C_major_BWV_846_-_Well_Tempered_Clavier_First_Book.mxl','major',120),
 ('beethoven',M+'Fur_Elise.mxl','minor',120),
 ('mozart',M+'Piano_Sonata_No._11_K._331_3rd_Movement_Rondo_alla_Turca.mxl','minor',120),
 ('chopin',M+'Chopin_-_Nocturne_Op_9_No_2_E_Flat_Major.mxl','major',72),
 ('satie',M+'Erik_Satie_-_Gymnopedie_No.1.mxl','major',76),
 ('haydn','OpenScore/StringQuartets/2614b0b2958dd1ce3f52e172a43e5f4d0e29570f/scores/Haydn,_Joseph/String_Quartet_in_C_major,_Hob.III19,_Op.9_No.1/sq9961690.mxl','major',120)]
def run(args):
 return subprocess.run(args,check=True,capture_output=True,text=True,timeout=150)
def get(path):
 with zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(BASE+urllib.parse.quote(path,safe='/'),timeout=30).read())) as z:
  root=ET.fromstring(z.read('META-INF/container.xml'))
  name=next(e.attrib['full-path'] for e in root.iter() if e.tag.split('}')[-1]=='rootfile')
  return z.read(name)
def midi_events(path):
 f=mido.MidiFile(path);t=Fraction(0);tempo=500000;active={};notes=[]
 for msg in mido.merge_tracks(f.tracks):
  t+=Fraction(msg.time*tempo,1000000*f.ticks_per_beat)
  if msg.type=='set_tempo':tempo=msg.tempo
  if msg.type=='note_on' and msg.velocity:
   active.setdefault((msg.channel,msg.note),[]).append(t)
  elif msg.type=='note_off' or msg.type=='note_on':
   k=(msg.channel,msg.note)
   if active.get(k):
    a=active[k].pop(0);notes.append((msg.note,a,t-a))
 if any(active.values()):raise ValueError('Unclosed MIDI notes')
 return notes
def normalized_midi(events,path):
 # Fixed 120 BPM; 4800 ticks/s. Same quantization, velocity and GM piano.
 f=mido.MidiFile(ticks_per_beat=2400);tr=mido.MidiTrack();f.tracks.append(tr)
 tr.append(mido.MetaMessage('set_tempo',tempo=500000))
 tr.append(mido.Message('program_change',program=0))
 changes=[]
 for p,a,d in events:
  if not 0<=p<=127:raise ValueError('Pitch outside MIDI')
  st=round(a*4800);en=max(st+1,round((a+d)*4800))
  changes.extend([(st,1,p),(en,0,p)])
 last=0
 for tick,on,p in sorted(changes):
  tr.append(mido.Message('note_on' if on else 'note_off',note=p,velocity=72 if on else 0,time=tick-last));last=tick
 f.save(path)
def render(mid,wav):
 run(['fluidsynth','-ni','-F',str(wav),'-r','22050','-g','0.5','-o','synth.reverb.active=0','-o','synth.chorus.active=0',SF,str(mid)])
def samples(p):
 with wave.open(str(p),'rb') as w:
  assert w.getsampwidth()==2
  return np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.int64),w.getframerate(),w.getnchannels()
def compare_audio(a,b):
 x,rate,ch=samples(a);y,r,c=samples(b);assert (rate,ch)==(r,c)
 n=max(len(x),len(y));x=np.pad(x,(0,n-len(x)));y=np.pad(y,(0,n-len(y)));delta=x-y
 return dict(pcm_equal=bool(np.array_equal(x,y)),sample_rate=rate,channels=ch,samples=n,max_error=int(np.max(np.abs(delta))),rmse=float(np.sqrt(np.mean(delta.astype(float)**2))),pcm_sha_a=hashlib.sha256(x.astype('<i2').tobytes()).hexdigest(),pcm_sha_b=hashlib.sha256(y.astype('<i2').tobytes()).hexdigest())
def tolerance(a,b,ms):
 # One-to-one maximum cardinality matching by pitch and both boundaries.
 # Dummy columns permit unmatched events; penalty dominates every valid edge.
 aa=defaultdict(list);bb=defaultdict(list)
 for p,t,d in a:aa[p].append((float(t),float(t+d)))
 for p,t,d in b:bb[p].append((float(t),float(t+d)))
 result=0;limit=ms/1000
 for p,x in aa.items():
  y=bb[p]
  if not y:continue
  x=np.array(x);y=np.array(y)
  delta=np.abs(x[:,None,:]-y[None,:,:]).max(axis=2)
  cost=np.where(delta<=limit+1e-12,delta,1e9)
  cost=np.concatenate([cost,np.full((len(x),len(x)),1000.)],axis=1)
  rr,cc=linear_sum_assignment(cost)
  result+=sum(int(c<len(y) and cost[r,c]<1000) for r,c in zip(rr,cc))
 return result

def check(name,xml,mode,bpm):
 row={'name':name};p=OUT/name;p.mkdir(exist_ok=True);x=p/'input.musicxml';x.write_bytes(xml)
 try:
  root=ET.fromstring(xml)
  external={};row['external_engines']={}
  try:
   score=m.converter.parse(str(x));raw=p/'music21-original.mid'
   if not root.findall('.//sound[@tempo]') and not score.recurse().getElementsByClass(m.tempo.MetronomeMark):
    score.insert(0,m.tempo.MetronomeMark(number=bpm));row['assumed_bpm']=bpm
   score.write('midi',fp=str(raw))
   a=midi_events(raw);row['reference_notes']=len(a)
   normalized_midi(a,p/'reference.mid');render(p/'reference.mid',p/'reference.wav')
   external['music21']=a;row['external_engines']['music21']={'status':'rendered','notes':len(a)}
  except Exception as e:
   row['external_engines']['music21']={'status':'error','reason':str(e)}
  for engine in ('musescore','verovio'):
   try:
    raw_other=p/(engine+'-original.mid')
    if engine=='musescore':
     exe=shutil.which('musescore3') or shutil.which('mscore3') or shutil.which('musescore')
     if not exe:raise RuntimeError('MuseScore executable not found')
     run(['xvfb-run','-a',exe,'-o',str(raw_other),str(x)])
    else:
     tk=verovio.toolkit()
     tk.setOptions({'inputFrom':'musicxml'})
     if not tk.loadData(xml.decode('utf-8')):raise RuntimeError('Verovio import failed')
     raw_other.write_bytes(base64.b64decode(tk.renderToMIDI()))
    events=midi_events(raw_other);external[engine]=events
    normalized_midi(events,p/(engine+'.mid'));render(p/(engine+'.mid'),p/(engine+'.wav'))
    row['external_engines'][engine]={'status':'rendered','notes':len(events)}
   except Exception as e:
    row['external_engines'][engine]={'status':'error','reason':str(e),'stderr':str(getattr(e,'stderr',''))[-1000:]}
  s=p/'converted.scripton';j=p/'conversion.json'
  args=['python3','converters/musicxml/convert.py',str(x),'--output',str(s),'--report',str(j)]
  if not root.findall('.//sound[@tempo]'):args+=['--bpm',str(bpm)]
  if any(k.find('mode') is None for k in root.findall('.//key')):args+=['--assume-mode',mode];row['assumed_mode']=mode
  if len({n.get('tempo') for n in root.findall('.//sound[@tempo]')})>1:args+=['--bake-tempo']
  v=subprocess.run(args,capture_output=True,text=True,timeout=150)
  if v.returncode:row.update(status='converter_rejected',reason=v.stderr.strip());return row
  js="""import fs from 'node:fs';import {resolve} from './implementations/javascript/src/index.js';const r=resolve(fs.readFileSync(process.argv[1],'utf8'));console.log(JSON.stringify(r.events.flatMap(e=>e.pitches.map(p=>[p,e.at,e.duration]))));"""
  b=[(pitch,Fraction(at),Fraction(d)) for pitch,at,d in json.loads(run(['node','--input-type=module','-e',js,str(s)]).stdout)]
  row['scripton_notes']=len(b)
  a=external.get('music21',[])
  # Nominal comparison: Music21 MIDI has its own tick quantization and articulation policy.
  quant=lambda z:Counter((p,round(a*4800),round((a+d)*4800)) for p,a,d in z)
  qa,qb=quant(a),quant(b)
  row.update(events_equal=qa==qb,only_reference=sum((qa-qb).values()),only_scripton=sum((qb-qa).values()))
  if name=='bach':
   def detail(counter):
    return [dict(pitch=k[0],start_tick=k[1],end_tick=k[2],start_seconds=k[1]/4800,end_seconds=k[2]/4800,count=v) for k,v in sorted(counter.items())]
   row['reference_only_events']=detail(qa-qb)
   row['scripton_only_events']=detail(qb-qa)
   report=json.loads(j.read_text())
   row['source_measures']=report.get('measures',[])
   row['tempo_map']=report.get('original_tempo_map',[])
   # Preserve XML context around divergent pitches, including written ties.
   pitches={k[0] for k in (qa-qb)}|{k[0] for k in (qb-qa)}
   written=[]
   for part in root.findall('part'):
    for measure in part.findall('measure'):
     for note in measure.findall('note'):
      pitch=note.find('pitch')
      if pitch is None:continue
      midi=(int(pitch.findtext('octave'))+1)*12+dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)[pitch.findtext('step')]+int(pitch.findtext('alter','0'))
      if midi in pitches:
       written.append(dict(part=part.get('id'),measure=measure.get('number'),pitch=midi,voice=note.findtext('voice'),staff=note.findtext('staff'),duration=note.findtext('duration'),ties=[t.get('type') for t in note.findall('tie')]))
   row['written_pitch_context']=written
   print('DIVERGENCES '+json.dumps({k:row[k] for k in ['reference_only_events','scripton_only_events','tempo_map','written_pitch_context','source_measures']}),flush=True)
  normalized_midi(b,p/'scripton.mid');render(p/'scripton.mid',p/'scripton.wav')
  row.update(status='compared')
  if 'music21' in external:row.update(**compare_audio(p/'reference.wav',p/'scripton.wav'))
  qs={engine:quant(events) for engine,events in external.items()}
  for engine,q in qs.items():
   row['external_engines'].setdefault(engine,{})
   row['external_engines'][engine].update(notes=sum(q.values()),matched=sum((q&qb).values()),only_reference=sum((q-qb).values()),only_scripton=sum((qb-q).values()))
   row['external_engines'][engine]['tolerance_matches']={str(ms):tolerance(external[engine],b,ms) for ms in (1,2,5,10,20)}
   wav=p/('reference.wav' if engine=='music21' else engine+'.wav')
   if wav.exists():row['external_engines'][engine]['audio']=compare_audio(wav,p/'scripton.wav')
  row['pairwise']={}
  for e,q in qs.items():
   for f,r in qs.items():
    if e<f:row['pairwise'][e+' vs '+f]={'matched':sum((q&r).values()),'only_a':sum((q-r).values()),'only_b':sum((r-q).values())}
  if len(qs)==3:
   # Median multiplicity per exact event is a majority vote, not mean pitch/time.
   keys=set().union(*(set(q) for q in qs.values()))
   consensus=Counter({k:sorted(q[k] for q in qs.values())[1] for k in keys})
   consensus=+consensus
   row['consensus']={'notes':sum(consensus.values()),'matched_scripton':sum((consensus&qb).values()),'only_consensus':sum((consensus-qb).values()),'only_scripton':sum((qb-consensus).values()),'unanimous':sum(min(q[k] for q in qs.values()) for k in keys)}
  print('CROSSCHECK '+json.dumps({k:row[k] for k in ('name','external_engines','pairwise','consensus') if k in row}),flush=True)
 except Exception as e:row.update(status='error',reason=str(e),stderr=getattr(e,'stderr',''))
 finally:
  x.unlink(missing_ok=True)
 return row

# Original control: one chord, a rest, sequential notes, and a sustained lower voice.
control=b'<score-partwise version="3.1"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>2</divisions><key><fifths>0</fifths><mode>major</mode></key><time><beats>4</beats><beat-type>4</beat-type></time></attributes><direction><sound tempo="120"/></direction><note><pitch><step>C</step><octave>4</octave></pitch><duration>2</duration><voice>1</voice><type>quarter</type></note><note><chord/><pitch><step>E</step><octave>4</octave></pitch><duration>2</duration><voice>1</voice><type>quarter</type></note><note><pitch><step>G</step><octave>4</octave></pitch><duration>1</duration><voice>1</voice><type>eighth</type></note><note><rest/><duration>1</duration><voice>1</voice><type>eighth</type></note><note><pitch><step>D</step><octave>4</octave></pitch><duration>4</duration><voice>1</voice><type>half</type></note><backup><duration>8</duration></backup><note><pitch><step>C</step><octave>3</octave></pitch><duration>8</duration><voice>2</voice><type>whole</type></note></measure></part></score-partwise>'
rows=[check('control',control,'major',120)]
print('EXTERNAL '+json.dumps(rows[0]),flush=True)
for name,url,mode,bpm in CASES:
 try:r=check(name,get(url),mode,bpm)
 except Exception as e:r=dict(name=name,status='download_error',reason=str(e))
 rows.append(r);print('EXTERNAL '+json.dumps(r),flush=True)
(OUT/'report.json').write_text(json.dumps(rows,indent=2))
if rows[0]['status']!='compared' or not rows[0].get('pcm_equal'):sys.exit(1)
