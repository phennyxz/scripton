import pathlib,tempfile,subprocess,urllib.request,urllib.parse,zipfile,io,json,xml.etree.ElementTree as E,math,struct,hashlib
from fractions import Fraction as F
# Independent reader for one measure, fixed tempo; no repetition/ties/graces.
def reference(xml,bpm):
 root=E.fromstring(xml); out=[]
 for part in root.findall('part'):
  div=int(part.findtext('measure/attributes/divisions')); pos=F(0); last=F(0)
  for el in part.find('measure'):
   if el.tag in ('backup','forward'):
    pos+=F(int(el.findtext('duration')),div)*(1 if el.tag=='forward' else -1);continue
   if el.tag!='note':continue
   dur=F(int(el.findtext('duration')),div); chord=el.find('chord') is not None
   at=last if chord else pos
   if not chord:last=at;pos+=dur
   p=el.find('pitch')
   if p is not None:
    midi=(int(p.findtext('octave'))+1)*12+dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)[p.findtext('step')]+int(p.findtext('alter','0'))
    out.append([midi,str(at*60/bpm),str(dur*60/bpm)])
 return out
def pcm(events):
 rate=16000; end=max(F(a)+F(d) for _,a,d in events); y=[0.]*(math.ceil(float(end)*rate)+1)
 for p,a,d in events:
  start=round(float(F(a))*rate); n=round(float(F(d))*rate); hz=440*2**((p-69)/12)
  for i in range(n):
   env=min(1,(i+1)/80,(n-i)/160);y[start+i]+=.08*env*math.sin(2*math.pi*hz*i/rate)
 return b''.join(struct.pack('<h',round(max(-1,min(1,v))*32767)) for v in y)
def check(title,xml,bpm):
 with tempfile.TemporaryDirectory() as d:
  p=pathlib.Path(d);x=p/'in.xml';s=p/'out.scripton';j=p/'report.json';x.write_bytes(xml)
  r=subprocess.run(['python3','converters/musicxml/convert.py',str(x),'--output',str(s),'--report',str(j),'--bpm',str(bpm),'--assume-mode','major'],capture_output=True,text=True)
  if r.returncode: print('ACOUSTIC '+json.dumps(dict(title=title,error=r.stderr)),flush=True);return
  js="""import fs from 'node:fs';import {resolve} from './implementations/javascript/src/index.js';const r=resolve(fs.readFileSync(process.argv[1],'utf8'));console.log(JSON.stringify(r.events.flatMap(e=>e.pitches.map(p=>[p,e.at,e.duration]))));"""
  a=reference(xml,bpm);b=json.loads(subprocess.check_output(['node','--input-type=module','-e',js,str(s)],text=True));a.sort();b.sort()
  pa,pb=pcm(a),pcm(b)
  print('ACOUSTIC '+json.dumps(dict(title=title,reference=a,scripton=b,source=s.read_text(),events_equal=a==b,pcm_equal=pa==pb,sha_a=hashlib.sha256(pa).hexdigest(),sha_b=hashlib.sha256(pb).hexdigest(),samples=len(pa)//2)),flush=True)
# Synthetic control independent of the converter test suite.
xml=b'<score-partwise><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>2</divisions><key><fifths>0</fifths><mode>major</mode></key><time><beats>4</beats><beat-type>4</beat-type></time></attributes><note><pitch><step>C</step><octave>4</octave></pitch><duration>2</duration></note><note><chord/><pitch><step>E</step><octave>4</octave></pitch><duration>2</duration></note><note><pitch><step>G</step><octave>4</octave></pitch><duration>1</duration></note><note><rest/><duration>1</duration></note><note><pitch><step>D</step><octave>4</octave></pitch><duration>4</duration></note><backup><duration>8</duration></backup><note><pitch><step>C</step><octave>3</octave></pitch><duration>8</duration><voice>2</voice></note></measure></part></score-partwise>'
# Ensure voice separation.
xml=xml.replace(b'<duration>2</duration></note>',b'<duration>2</duration><voice>1</voice></note>').replace(b'<duration>1</duration></note>',b'<duration>1</duration><voice>1</voice></note>').replace(b'<duration>4</duration></note>',b'<duration>4</duration><voice>1</voice></note>')
check('Controle original',xml,120)
# A clean real measure, explicitly an excerpt at test tempo, not a full performance.
url='https://raw.githubusercontent.com/musetrainer/library/9128876f6164d96997c877a2be843349a32bdabb/scores/Prelude_I_in_C_major_BWV_846_-_Well_Tempered_Clavier_First_Book.mxl'
try:
 with zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(url,timeout=30).read())) as z:
  target=next(x.attrib['full-path'] for x in E.fromstring(z.read('META-INF/container.xml')).iter() if x.tag.split('}')[-1]=='rootfile');root=E.fromstring(z.read(target))
 part=root.find('part');attrs=part.find('measure/attributes');div=attrs.findtext('divisions')
 import copy
 for m in part.findall('measure'):
  if m.find('attributes/divisions') is not None:div=m.findtext('attributes/divisions')
  if any(m.findall('.//'+tag) for tag in ['tie','tied','grace','ending','transpose','repeat']):continue
  new=E.Element('score-partwise');pl=copy.deepcopy(root.find('part-list'));new.append(pl);p=E.SubElement(new,'part',id=part.get('id'));mm=E.SubElement(p,'measure',number='1');at=copy.deepcopy(attrs);at.find('divisions').text=div;mm.append(at)
  for e in m:
   if e.tag in ('note','backup','forward'):mm.append(copy.deepcopy(e))
  check('Bach BWV846 compasso '+m.get('number'),E.tostring(new),120);break
except Exception as e: print('ACOUSTIC '+json.dumps(dict(title='Bach',error=str(e))),flush=True)
