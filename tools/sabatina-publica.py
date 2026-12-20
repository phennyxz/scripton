import pathlib, tempfile, subprocess, urllib.request, urllib.parse, zipfile, io, json, xml.etree.ElementTree as ET, hashlib
base='https://raw.githubusercontent.com/'
m='musetrainer/library/9128876f6164d96997c877a2be843349a32bdabb/scores/'
cases=[
 ('Bach BWV846',m+'Prelude_I_in_C_major_BWV_846_-_Well_Tempered_Clavier_First_Book.mxl','major',120),
 ('Beethoven Fur Elise',m+'Fur_Elise.mxl','minor',120),
 ('Mozart Rondo alla Turca',m+'Piano_Sonata_No._11_K._331_3rd_Movement_Rondo_alla_Turca.mxl','minor',120),
 ('Chopin Nocturne op9/2',m+'Chopin_-_Nocturne_Op_9_No_2_E_Flat_Major.mxl','major',72),
 ('Satie Gymnopedie 1',m+'Erik_Satie_-_Gymnopedie_No.1.mxl','major',76),
 ('Haydn op9/1','OpenScore/StringQuartets/2614b0b2958dd1ce3f52e172a43e5f4d0e29570f/scores/Haydn,_Joseph/String_Quartet_in_C_major,_Hob.III19,_Op.9_No.1/sq9961690.mxl','major',120)]
def run(args):
 return subprocess.run(args,capture_output=True,text=True,timeout=90)
for title,url,mode,bpm in cases:
 row={'title':title,'source':url}
 try:
  data=urllib.request.urlopen(base+urllib.parse.quote(url,safe='/'),timeout=25).read()
  with zipfile.ZipFile(io.BytesIO(data)) as z:
   root=ET.fromstring(z.read('META-INF/container.xml'))
   target=next(x.attrib['full-path'] for x in root.iter() if x.tag.split('}')[-1]=='rootfile')
   xml=z.read(target)
  root=ET.fromstring(xml)
  row.update(sha256=hashlib.sha256(xml).hexdigest(),xml_notes=len(root.findall('.//note/pitch')),rights=[x.text for x in root.findall('.//identification/rights')],ties=len(root.findall('.//tie')),graces=len(root.findall('.//grace')),tempos=sorted(set(x.get('tempo') for x in root.findall('.//sound') if x.get('tempo'))))
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d); x=p/'in.xml'; x.write_bytes(xml); s=p/'out.scripton'; j=p/'report.json'; c=p/'compact.scripton'
   args=['python3','converters/musicxml/convert.py',str(x),'--output',str(s),'--report',str(j)]
   # Explicit fallback only when absent; no alteration of XML.
   if not row['tempos']: args+=['--bpm',str(bpm)];row['assumed_bpm']=bpm
   if any(k.find('mode') is None for k in root.findall('.//key')): args+=['--assume-mode',mode];row['assumed_mode']=mode
   a=run(args)
   if a.returncode: row.update(status='rejected',error=a.stderr[-1500:])
   else:
    report=json.loads(j.read_text()); row.update(warnings=report.get('warnings'),notes=report.get('notes'),duration=report.get('duration'),source_bytes=s.stat().st_size)
    v=run(['node','tools/verificar-importacao.mjs',str(s),str(j)])
    row.update(status='matched' if v.returncode==0 else 'mismatch',verification=(v.stdout+v.stderr)[-1500:])
    if v.returncode==0:
     try:
      a=run(['node','tools/adensar.mjs',str(s),'--output',str(c)])
      if a.returncode: row['compact_error']=a.stderr[-1000:]
      else:
       v=run(['node','tools/verificar-importacao.mjs',str(c),str(j)])
       row.update(compact_bytes=c.stat().st_size,compact_matched=v.returncode==0,compact_verification=(v.stdout+v.stderr)[-1000:])
     except subprocess.TimeoutExpired: row['compact_error']='timeout'
 except Exception as e: row.update(status='error',error=str(e))
 print('RESULT '+json.dumps(row,ensure_ascii=False),flush=True)
