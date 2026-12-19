import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {resolve,compact,compare} from '../../implementations/javascript/src/index.js';
import {verify} from '../../tools/verificar-importacao.mjs';
const converter=fileURLToPath(new URL('../../converters/musicxml/convert.py',import.meta.url));
const n=(step,oct,d=1,extra='',voice=1)=>'<note>'+extra+'<pitch><step>'+step+'</step><octave>'+oct+'</octave></pitch><duration>'+d+'</duration><voice>'+voice+'</voice></note>';
const attrs=(beats=2,fifths=0,mode='major')=>'<attributes><divisions>1</divisions><key><fifths>'+fifths+'</fifths>'+(mode?'<mode>'+mode+'</mode>':'')+'</key><time><beats>'+beats+'</beats><beat-type>4</beat-type></time></attributes>';
const tempo='<direction><sound tempo="120"/></direction>';
const m=(content,i=1)=>'<measure number="'+i+'">'+content+'</measure>';
const start='<barline location="left"><repeat direction="forward"/></barline>';
const end='<barline location="right"><repeat direction="backward" times="2"/></barline>';
const xml=(measures)=>'<score-partwise><part-list><score-part id="P1"><part-name>Flauta</part-name></score-part></part-list><part id="P1">'+measures+'</part></score-partwise>';
function run(content,args=[],reject=false){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'scripton-xml-'));
 try{
  const input=path.join(dir,'in.xml'),output=path.join(dir,'out.scripton'),report=path.join(dir,'out.json');
  fs.writeFileSync(input,content);
  if(reject){const p=spawnSync('python3',[converter,input,'--output',output,'--report',report,...args],{encoding:'utf8'});assert.notEqual(p.status,0);assert.ok(!fs.existsSync(output));return p.stderr}
  execFileSync('python3',[converter,input,'--output',output,'--report',report,...args],{stdio:'pipe'});
  const source=fs.readFileSync(output,'utf8'),details=JSON.parse(fs.readFileSync(report,'utf8'));
  verify(source,details);return {source,details,r:resolve(source)};
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
}
test('MusicXML explícito: duas vozes, acorde, staccato e repetição; valores esperados independentes',()=>{
 const content=m(attrs()+tempo+start+n('C',4,1)+n('D',4,1,'<notations><articulations><staccato/></articulations></notations>')+'<backup><duration>2</duration></backup>'+n('C',3,2,'',2)+n('E',3,2,'<chord/>',2)+end);
 const {source,r,details}=run(xml(content));
 assert.equal(r.total,'2');assert.equal(details.notes,8);assert.equal(details.performed_measures,2);
 const flat=r.events.flatMap(e=>e.tones.map(t=>[t,e.at,e.duration,e.instrument,e.techniques]));
 assert.deepEqual(flat,[
 ['c4','0','1/2','Flauta',[]],['d4','1/2','1/2','Flauta',['staccato']],['c3','0','1','Flauta',[]],['e3','0','1','Flauta',[]],
 ['c4','1','1/2','Flauta',[]],['d4','3/2','1/2','Flauta',['staccato']],['c3','1','1','Flauta',[]],['e3','1','1','Flauta',[]]]);
 assert.ok(source.includes('2c3e3'));assert.ok(!source.includes('^'));
 const c=compact(source);assert.equal(compare(source,c).status,'equivalent');assert.ok(c.length<source.length);
});
test('MusicXML explícito: compasso/tonalidade local e retorno, sem mudar BPM',()=>{
 const {r}=run(xml(m(attrs()+tempo+n('C',4,2))+m(attrs(3,1)+n('G',4,3),2)+m(attrs()+n('C',4,2),3)));
 assert.deepEqual(r.events.map(e=>[e.key.tonic,e.key.numerator,e.at,e.duration]),[['c',2,'0','1'],['g',3,'1','3/2'],['c',2,'5/2','1']]);assert.equal(r.total,'7/2');
});
test('MusicXML: modo ou BPM ausentes exigem decisão explícita; rejeitar alteração objetiva e ties',()=>{
 const missing=xml(m(attrs(2,1,'')+tempo+n('G',4,2)));
 assert.match(run(missing,[],true),/modo tonal ausente/);
 assert.equal(run(missing,['--assume-mode','major']).r.key.tonic,'g');
 assert.match(run(xml(m(attrs()+n('C',4,2))),[],true),/BPM ausente/);
 assert.equal(run(xml(m(attrs()+n('C',4,2))),['--bpm','100']).r.bpm,'100');
 assert.match(run(xml(m(attrs()+tempo+n('C',4,2))+m('<direction><sound tempo="90"/></direction>'+n('D',4,2),2)),[],true),/mudança objetiva/);
 assert.match(run(xml(m(attrs()+tempo+n('C',4,2,'<tie type="start"/>'))),[],true),/tie/);
});
test('MusicXML: quarto fracionário preservado exatamente; notas e notas repetidas distintas',()=>{
 const content=attrs().replace('<divisions>1','<divisions>3')+tempo+n('C',4,1)+n('C',4,2)+n('D',4,3);
 const {r,source}=run(xml(m(content)));assert.equal(r.total,'1');
 assert.deepEqual(r.events.map(e=>e.duration),['1/6','1/3','1/2']);
 assert.equal(r.events.length,3);assert.ok(source.includes('4R3'));
});
test('MusicXML: marca não traduzida é relatada, não inventada',()=>{
 const {r,details}=run(xml(m(attrs()+tempo+'<direction><direction-type><dynamics><mf/></dynamics></direction-type></direction>'+n('C',4,2,'<notations><slur type="start"/></notations>'))));
 assert.ok(details.warnings.some(x=>x.includes('ligaduras')));assert.ok(details.warnings.some(x=>x.includes('dinâmica')));assert.equal(r.events[0].expression,null);
});
test('MusicXML: partes alinhadas com timbres e contextos distintos simultâneos',()=>{
 const p1=m(attrs(2,0)+tempo+n('C',4,2));
 const p2=m(attrs(2,1)+n('G',3,2));
 const source='<score-partwise><part-list><score-part id="P1"><part-name>Flauta</part-name></score-part><score-part id="P2"><part-name>Violoncelo</part-name></score-part></part-list><part id="P1">'+p1+'</part><part id="P2">'+p2+'</part></score-partwise>';
 const {r}=run(source);assert.equal(r.total,'1');assert.equal(r.key,null);
 assert.deepEqual(r.events.map(e=>[e.at,e.key.tonic,e.instrument]),[['0','c','Flauta'],['0','g','Violoncelo']]);
});
test('MusicXML: casas/aninhamento são recusados explicitamente',()=>{
 assert.match(run(xml(m(attrs()+tempo+n('C',4,2)+'<barline><ending number="1" type="start"/></barline>')),[],true),/ending/);
 assert.match(run(xml(m(attrs()+tempo+start+n('C',4,2))+m(start+n('D',4,2)+end,2)),[],true),/aninhadas/);
});

test('tie entre compassos: ataque único e duração integral',()=>{
 const {r,details}=run(xml(m(attrs()+tempo+n('C',4,2,'<tie type="start"/>'))+m(n('C',4,2,'<tie type="stop"/>'),2)));
 assert.equal(details.notes,1);assert.equal(r.total,'2');
 assert.deepEqual(r.events.filter(e=>e.tones.length).map(e=>[e.tones,e.at,e.duration]),[[['c4'],'0','2']]);
});
test('casas convencionais: corpo, primeira, corpo, segunda',()=>{
 const e1='<barline location="left"><ending number="1" type="start"/></barline>';
 const e2='<barline location="left"><ending number="2" type="start"/></barline>';
 const close1='<barline location="right"><ending number="1" type="stop"/><repeat direction="backward"/></barline>';
 const close2='<barline location="right"><ending number="2" type="discontinue"/></barline>';
 const {r,details}=run(xml(m(attrs()+tempo+start+n('C',4,2))+m(e1+n('D',4,2)+close1,2)+m(e2+n('E',4,2)+close2,3)));
 assert.equal(r.total,'4');assert.equal(details.performed_measures,4);
 assert.deepEqual(r.events.filter(e=>e.tones.length).flatMap(e=>e.tones),['c4','d4','c4','e4']);
});
