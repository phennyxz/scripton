import pathlib,json,subprocess,sys,shutil
from fractions import Fraction
import mido
from xml.etree.ElementTree import Element,SubElement,tostring
m=json.loads(pathlib.Path(sys.argv[1]).read_text());out=pathlib.Path('calibration-c0b');out.mkdir(exist_ok=True)
def child(parent,tag,text=None,**attrs):
 e=SubElement(parent,tag,attrs);e.text=str(text) if text is not None else None;return e
def fixture(bpm,art):
 root=Element('score-partwise',version='3.1');pl=child(root,'part-list');sp=child(pl,'score-part',id='P1');child(sp,'part-name','Piano');p=child(root,'part',id='P1');me=child(p,'measure',number='1');a=child(me,'attributes');child(a,'divisions',2);t=child(a,'time');child(t,'beats',4);child(t,'beat-type',4);c=child(a,'clef');child(c,'sign','G');child(c,'line',2);di=child(me,'direction');dt=child(di,'direction-type');met=child(dt,'metronome');child(met,'beat-unit','quarter');child(met,'per-minute',bpm);child(di,'sound',tempo=str(bpm))
 for step,d,typ in [('C',2,'quarter'),('D',4,'half'),('E',1,'eighth')]:
  n=child(me,'note');pi=child(n,'pitch');child(pi,'step',step);child(pi,'octave',4);child(n,'duration',d);child(n,'type',typ)
  if art:child(child(child(n,'notations'),'articulations'),'staccato')
 n=child(me,'note');child(n,'rest');child(n,'duration',1);child(n,'type','eighth')
 return tostring(root,encoding='utf-8',xml_declaration=True)
rows=[]
for bpm in m['bpm']:
 for art in (False,True):
  row={'bpm':bpm,'articulated':art}
  try:
   name=f'{bpm}-'+('staccato' if art else 'plain');xml=out/(name+'.musicxml');mid=out/(name+'.mid');xml.write_bytes(fixture(bpm,art));exe=shutil.which('musescore3') or shutil.which('mscore3')
   subprocess.run(['xvfb-run','-a',exe,'-o',str(mid),str(xml)],check=True,capture_output=True,timeout=90)
   f=mido.MidiFile(mid);tick=0;active={};notes=[];tempos=[]
   for msg in mido.merge_tracks(f.tracks):
    tick+=msg.time
    if msg.type=='set_tempo':tempos.append([tick,msg.tempo])
    if msg.type=='note_on' and msg.velocity:active[msg.channel,msg.note]=tick
    elif msg.type=='note_off' or msg.type=='note_on':
     k=(msg.channel,msg.note)
     if k in active:notes.append([msg.note,active.pop(k),tick])
   if active:raise ValueError('unclosed notes')
   expected=[[60,0,f.ticks_per_beat],[62,f.ticks_per_beat,3*f.ticks_per_beat],[64,3*f.ticks_per_beat,7*f.ticks_per_beat//2]]
   projected=[[p,a,e+1] for p,a,e in notes]
   row.update(ticks_per_beat=f.ticks_per_beat,tempos=tempos,expected=expected,raw=notes,projected=None if art else projected,status='EXPLORATORY' if art else ('PASS' if sorted(projected)==sorted(expected) else 'FAIL'))
  except Exception as e:row.update(status='BLOCKED',reason=str(e))
  rows.append(row);print('C0B '+json.dumps(row),flush=True)
(out/'report.json').write_text(json.dumps(rows,indent=2))
if any(r['status']!='PASS' for r in rows if not r['articulated']):sys.exit(1)
