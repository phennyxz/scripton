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
import mir_eval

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


manifest=json.loads(pathlib.Path(sys.argv[1]).read_text())
def serialize(z):return [[p,str(t),str(d)] for p,t,d in z]
def extract(path,correction=False):
 f=mido.MidiFile(path);t=Fraction(0);tempo=500000;active=defaultdict(list);notes=[];issues=[]
 for msg in mido.merge_tracks(f.tracks):
  t+=Fraction(msg.time*tempo,1000000*f.ticks_per_beat)
  if msg.type=='set_tempo':tempo=msg.tempo
  if msg.type=='note_on' and msg.velocity:
   k=(msg.channel,msg.note)
   if active[k]:issues.append('overlap same channel/pitch '+str(k))
   active[k].append(t)
  elif msg.type=='note_off' or msg.type=='note_on':
   k=(msg.channel,msg.note)
   if not active[k]:issues.append('unmatched off '+str(k));continue
   a=active[k].pop(0);d=t-a+(Fraction(tempo,1000000*f.ticks_per_beat) if correction else 0)
   if d<=0:issues.append('nonpositive duration')
   notes.append((msg.note,a,d))
 if any(active.values()):issues.append('unclosed notes')
 return notes,issues
def metrics(ref,obs):
 def scores(n):
  p=n/len(obs) if obs else 0;r=n/len(ref) if ref else 0
  return dict(matches=n,precision=p,recall=r,f1=2*p*r/(p+r) if p+r else 0)
 exact=sum((Counter(ref)&Counter(obs)).values())
 result={'exact_rational':scores(exact),'tolerances_ms':{str(ms):scores(tolerance(ref,obs,ms)) for ms in (0,1,2,5,10,20,50)}}
 if ref and obs and all(d>0 for _,_,d in ref+obs):
  intervals=lambda z:np.array([[float(t),float(t+d)] for p,t,d in z])
  hz=lambda z:np.array([440*2**((p-69)/12) for p,t,d in z])
  p,r,f,o=mir_eval.transcription.precision_recall_f1_overlap(intervals(ref),hz(ref),intervals(obs),hz(obs))
  result['mir_eval_default']=dict(precision=p,recall=r,f1=f,overlap=o)
 return result
def audio(a,b,p,tag):
 for label,z in [('reference',a),('scripton',b)]:
  normalized_midi(z,p/(tag+'-'+label+'.mid'));render(p/(tag+'-'+label+'.mid'),p/(tag+'-'+label+'.wav'))
 x,rate,ch=samples(p/(tag+'-reference.wav'));y,r,c=samples(p/(tag+'-scripton.wav'))
 v=compare_audio(p/(tag+'-reference.wav'),p/(tag+'-scripton.wav'))
 v.update(pcm_equal_strict=bool(np.array_equal(x,y)),reference_samples=len(x),scripton_samples=len(y),raw_sha_reference=hashlib.sha256(x.astype('<i2').tobytes()).hexdigest(),raw_sha_scripton=hashlib.sha256(y.astype('<i2').tobytes()).hexdigest())
 return v
def evaluate(name,url,mode,bpm):
 p=OUT/name;p.mkdir(exist_ok=True);row={'name':name,'source':url,'engines':{}}
 try:
  xml=get(url);row['xml_sha256']=hashlib.sha256(xml).hexdigest();x=p/'input.musicxml';x.write_bytes(xml);root=ET.fromstring(xml)
  refs={}
  for engine in ('music21','musescore','verovio'):
   info={};row['engines'][engine]=info
   try:
    raw=p/(engine+'-original.mid')
    if engine=='music21':
     score=m.converter.parse(str(x))
     if not root.findall('.//sound[@tempo]') and not score.recurse().getElementsByClass(m.tempo.MetronomeMark):score.insert(0,m.tempo.MetronomeMark(number=bpm))
     score.write('midi',fp=str(raw))
    elif engine=='musescore':
     exe=shutil.which('musescore3') or shutil.which('mscore3');run(['xvfb-run','-a',exe,'-o',str(raw),str(x)])
    else:
     tk=verovio.toolkit();tk.setOptions({'inputFrom':'musicxml'})
     if not tk.loadData(xml.decode('utf-8')):raise ValueError('Verovio import failed')
     raw.write_bytes(base64.b64decode(tk.renderToMIDI()))
    z,issues=extract(raw);info.update(notes=len(z),issues=issues,status='INCONCLUSIVE' if issues else 'EXTRACTED')
    info['events']=serialize(z);refs[engine]=z
    if engine=='musescore':info['plus_one_tick_diagnostic_events']=serialize(extract(raw,True)[0])
   except Exception as e:info.update(status='BLOCKED',reason=str(e))
  s=p/'converted.scripton';j=p/'conversion.json';args=['python3','converters/musicxml/convert.py',str(x),'--output',str(s),'--report',str(j)]
  if not root.findall('.//sound[@tempo]'):args+=['--bpm',str(bpm)]
  if any(k.find('mode') is None for k in root.findall('.//key')):args+=['--assume-mode',mode]
  if len({n.get('tempo') for n in root.findall('.//sound[@tempo]')})>1:args+=['--bake-tempo']
  v=subprocess.run(args,capture_output=True,text=True,timeout=150);row['converter_stderr']=v.stderr
  if v.returncode:row.update(status='INCONCLUSIVE',stage='converter_rejected');return row
  js="""import fs from 'node:fs';import {resolve} from './implementations/javascript/src/index.js';const r=resolve(fs.readFileSync(process.argv[1],'utf8'));console.log(JSON.stringify(r.events.flatMap(e=>e.pitches.map(p=>[p,e.at,e.duration]))));"""
  obs=[(p,Fraction(a),Fraction(d)) for p,a,d in json.loads(run(['node','--input-type=module','-e',js,str(s)]).stdout)]
  row['scripton_notes']=len(obs);row['scripton_events']=serialize(obs)
  for engine,z in refs.items():
   info=row['engines'][engine]
   try:
    info['metrics']=metrics(z,obs)
    if engine=='musescore':info['plus_one_tick_diagnostic_metrics']=metrics(extract(p/'musescore-original.mid',True)[0],obs)
    if not info['issues']:
     try:info['audio']=audio(z,obs,p,engine)
     except Exception as e:info['audio_error']=str(e)
   except Exception as e:info['metrics_error']=str(e)
  row['status']='INCONCLUSIVE';row['stage']='comparison_requires_source_adjudication'
 except Exception as e:row.update(status='BLOCKED',reason=str(e))
 finally:
  for file in p.iterdir():file.unlink(missing_ok=True)
 return row
def get(path):
 data=urllib.request.urlopen(BASE+urllib.parse.quote(path,safe='/'),timeout=60).read()
 case=next(c for c in manifest['cases'] if path.endswith('/'+c['path']))
 blob=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
 if blob!=case['blob']:raise ValueError('source blob mismatch')
 return data
CASES=[(c['id'],manifest['corpus']['repo']+'/'+manifest['corpus']['commit']+'/'+c['path'],c['mode'],c['bpm']) for c in manifest['cases']]
rows=[]
for case in CASES:
 row=evaluate(*case);rows.append(row)
 compact={k:v for k,v in row.items() if k!='scripton_events'}
 compact['engines']={k:{a:b for a,b in v.items() if a not in ('events','plus_one_tick_diagnostic_events')} for k,v in row['engines'].items()}
 print('D1 '+json.dumps(compact),flush=True)
(OUT/'d1-report.json').write_text(json.dumps({'manifest_sha256':hashlib.sha256(pathlib.Path(sys.argv[1]).read_bytes()).hexdigest(),'soundfont_sha256':hashlib.sha256(pathlib.Path(SF).read_bytes()).hexdigest(),'rows':[{k:v for k,v in row.items() if k!='scripton_events' and k!='engines'}|{'engines':{k:{a:b for a,b in v.items() if a not in ('events','plus_one_tick_diagnostic_events')} for k,v in row['engines'].items()}} for row in rows]},indent=2))
