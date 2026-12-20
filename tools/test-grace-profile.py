import json, pathlib, tempfile, subprocess, sys
from fractions import Fraction as F
ROOT=pathlib.Path(__file__).resolve().parents[1]
def note(step,extra='',dur='<duration>4</duration>',typ='quarter'):
 return f'<note>{extra}<pitch><step>{step}</step><octave>4</octave></pitch>{dur}<type>{typ}</type></note>'
def score(notes):
 return '<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>4</divisions></attributes>'+notes+'</measure></part></score-partwise>'
cases=[
 ('strict',note('D','<grace/>','','16th')+note('E'),False,[], 'strict'),
 ('graphical',note('D','<grace/>','','16th')+note('E'),True,[('d4','0','1/32'),('e4','1/32','15/32')],'graphical'),
 ('explicit',note('D','<grace steal-time-following="25"/>','','eighth')+note('E'),True,[('d4','0','1/8'),('e4','1/8','3/8')],'graphical'),
 ('group',note('D','<grace/>','','16th')+note('F','<grace/>','','32nd')+note('E'),True,[('d4','0','1/32'),('f4','1/32','1/64'),('e4','3/64','29/64')],'graphical'),
 ('unsupported_previous',note('C')+note('D','<grace steal-time-previous="25"/>','','eighth')+note('E'),False,[],'graphical'),
 ('unsupported_make_time',note('D','<grace make-time="1"/>','','eighth')+note('E'),False,[],'graphical'),
 ('ordinary',note('E'),True,[('e4','0','1/2')],'graphical')]
cases += [
 ('donor_chord',note('D','<grace/>','','16th')+note('E')+note('G','<chord/>'),True,[('d4','0','1/32'),('e4','1/32','15/32'),('g4','1/32','15/32')],'graphical'),
 ('grace_chord',note('D','<grace/>','','16th')+note('F','<grace/><chord/>','','16th')+note('E'),True,[('d4','0','1/32'),('f4','0','1/32'),('e4','1/32','15/32')],'graphical'),
 ('unequal_donor',note('D','<grace/>','','16th')+note('E')+note('G','<chord/>','<duration>2</duration>'),False,[],'graphical'),
 ('incompatible_grace_chord',note('D','<grace/>','','16th')+note('F','<grace/><chord/>','','eighth')+note('E'),False,[],'graphical'),
 ('incoming_tie',note('D','<grace/>','','16th')+note('E','<tie type="stop"/>'),False,[],'graphical'),
 ('outgoing_tie',note('D','<grace/>','','16th')+note('E','<tie type="start"/>')+note('E','<tie type="stop"/>'),True,[('d4','0','1/32'),('e4','1/32','31/32')],'graphical')]
failed=0
for name,notes,ok,expected,profile in cases:
 with tempfile.TemporaryDirectory() as td:
  p=pathlib.Path(td);x=p/'in.xml';x.write_text(score(notes));out=p/'out.txt';report=p/'report.json'
  r=subprocess.run([sys.executable,str(ROOT/'converters/musicxml/convert.py'),str(x),'--output',str(out),'--report',str(report),'--bpm','120','--grace-profile',profile],capture_output=True,text=True)
  passed=(r.returncode==0)==ok; detail=r.stderr
  if ok and r.returncode==0:
   j=json.loads(report.read_text());actual=[(n['tone'],n['at'],n['duration']) for n in j['expected_notes']]
   passed &= actual==expected and j['duration']==('1' if name=='outgoing_tie' else '1/2')
   js="import fs from 'node:fs';import {resolve} from './implementations/javascript/src/index.js';const r=resolve(fs.readFileSync(process.argv[1],'utf8'));console.log(JSON.stringify(r.events.filter(e=>e.pitches.length).flatMap(e=>e.tones.map(t=>[t,e.at,e.duration,e.techniques]))));"
   rr=subprocess.run(['node','--input-type=module','-e',js,str(out)],cwd=ROOT,capture_output=True,text=True)
   if rr.returncode:passed=False;detail+=rr.stderr
   else:
    resolved=json.loads(rr.stdout);passed &= [tuple(v[:3]) for v in resolved]==expected
    passed &= all(('grace' in v[3]) == (v[0] in ('d4','f4') and name!='ordinary') for v in resolved)
    passed &= j['repertoire_version']=='0.1.0'
    detail+=str(resolved)
  print('GRACE_TEST '+json.dumps(dict(name=name,passed=bool(passed),detail=detail)),flush=True);failed+=not passed
sys.exit(bool(failed))
