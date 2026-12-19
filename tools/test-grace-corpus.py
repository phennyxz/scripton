"""Development regression only; no full-score semantic oracle."""
import json, pathlib, subprocess, sys, tempfile, hashlib, urllib.request, urllib.parse, zipfile, io
import xml.etree.ElementTree as ET
from collections import Counter
from fractions import Fraction as F
ROOT=pathlib.Path(__file__).resolve().parents[1]
BASE='https://raw.githubusercontent.com/'
M='musetrainer/library/9128876f6164d96997c877a2be843349a32bdabb/scores/'
CASES=[
 ('C-beethoven',M+'Fur_Elise.mxl','minor',120),
 ('C-mozart',M+'Piano_Sonata_No._11_K._331_3rd_Movement_Rondo_alla_Turca.mxl','minor',120),
 ('C-chopin',M+'Chopin_-_Nocturne_Op_9_No_2_E_Flat_Major.mxl','major',72),
 ('C-haydn','OpenScore/StringQuartets/2614b0b2958dd1ce3f52e172a43e5f4d0e29570f/scores/Haydn,_Joseph/String_Quartet_in_C_major,_Hob.III19,_Op.9_No.1/sq9961690.mxl','major',120)]
manifest=json.loads((ROOT/'docs/research/EXP-001-D.json').read_text())
for c in manifest['cases']:
 if c['id'] in ('D02','D03','D04'):
  CASES.append((c['id'],manifest['corpus']['repo']+'/'+manifest['corpus']['commit']+'/'+c['path'],c['mode'],c['bpm']))
def download(path):
 data=urllib.request.urlopen(BASE+urllib.parse.quote(path,safe='/'),timeout=60).read()
 if path.endswith('.mxl'):
  with zipfile.ZipFile(io.BytesIO(data)) as z:
   root=ET.fromstring(z.read('META-INF/container.xml'))
   return z.read(next(e.attrib['full-path'] for e in root.iter() if e.tag.split('}')[-1]=='rootfile'))
 return data
def check(case):
 name,url,mode,bpm=case
 row={'name':name,'source':url,'previous':'grace refusal'}
 try:
  data=download(url);row['sha256']=hashlib.sha256(data).hexdigest()
  root=ET.fromstring(data)
  for n in root.iter():n.tag=n.tag.split('}')[-1]
  notes=[n for n in root.findall('.//note') if n.find('grace') is not None]
  row['inventory']={'grace_count':len(notes),'types':dict(Counter(n.findtext('type') or 'missing' for n in notes)),'attribute_names':dict(Counter(k for n in notes for k in n.find('grace').attrib)),'dots':sum(bool(n.findall('dot')) for n in notes),'tuplets':sum(n.find('time-modification') is not None for n in notes),'chord':sum(n.find('chord') is not None for n in notes),'tie':sum(n.find('tie') is not None or n.find('./notations/tied') is not None for n in notes)}
  with tempfile.TemporaryDirectory() as td:
   p=pathlib.Path(td);x=p/'input.xml';x.write_bytes(data);out=p/'out.txt';report=p/'report.json'
   args=[sys.executable,str(ROOT/'converters/musicxml/convert.py'),str(x),'--output',str(out),'--report',str(report),'--grace-profile','graphical']
   if not root.findall('.//sound[@tempo]'):args+=['--bpm',str(bpm)]
   if any(k.find('mode') is None for k in root.findall('.//key')):args+=['--assume-mode',mode]
   if len({n.get('tempo') for n in root.findall('.//sound[@tempo]')})>1:args+=['--bake-tempo']
   r=subprocess.run(args,capture_output=True,text=True,timeout=180);row['diagnostics']=r.stderr
   if r.returncode:row['status']='REFUSED';return row
   j=json.loads(report.read_text());row.update(status='CONVERTED',notes=j['notes'],duration=j['duration'],grace_resolved=len(j['grace_resolutions']),policies=dict(Counter(v['policy'] for v in j['grace_resolutions'])))
   js="import fs from 'node:fs';import {resolve} from './implementations/javascript/src/index.js';const r=resolve(fs.readFileSync(process.argv[1],'utf8'));console.log(JSON.stringify(r.events.flatMap(e=>e.tones.map(t=>[t,e.at,e.duration,e.techniques.includes('grace')]))));"
   r=subprocess.run(['node','--input-type=module','-e',js,str(out)],cwd=ROOT,capture_output=True,text=True,timeout=180)
   if r.returncode:row.update(status='RESOLVER_ERROR',resolver_error=r.stderr[-2000:]);return row
   expected=Counter((n['tone'],F(n['at']),F(n['duration']),'grace' in n['techniques']) for n in j['expected_notes'])
   actual=Counter((t,F(a),F(d),g) for t,a,d,g in json.loads(r.stdout))
   row.update(status='CONSISTENT' if actual==expected else 'MISMATCH',resolved_events=sum(actual.values()),missing=sum((expected-actual).values()),extra=sum((actual-expected).values()))
 except Exception as e:row.update(status='BLOCKED',reason=str(e))
 return row
rows=[]
for case in CASES:
 row=check(case);rows.append(row);print('GRACE_CORPUS '+json.dumps(row),flush=True)
pathlib.Path('grace-corpus-report.json').write_text(json.dumps(rows,indent=2))
