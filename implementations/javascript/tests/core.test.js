import test from 'node:test';import assert from 'node:assert/strict';import {parseScripton,expandScripton,normalizeScripton} from '../src/index.js';
const input='BPM120;4R-1;ts(4(e f 8(d a))4)';
test('exemplo manual',()=>{const r=parseScripton(input);assert.equal(r.total,'3/8');assert.deepEqual(r.events.map(e=>e.duration),['1/8','1/8','1/16','1/16']);assert.deepEqual(r.events.map(e=>e.techniques),Array(4).fill(['staccato']));});
test('expansão e normalização',()=>{for(const src of [expandScripton(input),normalizeScripton(input)]){const r=parseScripton(src);assert.equal(r.total,'3/8');assert.deepEqual(r.events.map(e=>e.tones),[['e4'],['f4'],['d4'],['a4']]);}});
test('oitavas negativas e tempo exato',()=>{const r=parseScripton('BPM120 R4 9007199254740993c-1');assert.equal(r.total,'9007199254740993/8');assert.deepEqual(r.events[0].tones,['c-1']);});
test('supressão',()=>{const r=parseScripton('BPM120 R4 ts(4c4 t0(4d4 tv(4e4)) 4f4)');assert.deepEqual(r.events.map(e=>e.techniques),[['staccato'],[],['vibrato'],['staccato']]);});
test('listas fechadas',()=>{assert.throws(()=>parseScripton('BPM120 R4 T: legato; t1(4c4)'));assert.equal(parseScripton('BPM120 R4 T(legato) t1(4c4)').events[0].techniques[0],'legato');});
test('transição conserva duração nominal e relações',()=>{const r=parseScripton('BPM120;4R-1;tS{4e4 4g4} 4a4');assert.equal(r.total,'3/8');assert.equal(r.events[2].at,'1/4');assert.equal(r.relations.length,1);assert.equal(r.relations[0].duration,'1/4');for(const f of [expandScripton,normalizeScripton]){const out=f(r.source);assert.ok(out.includes('{'));assert.deepEqual(parseScripton(out).relations,r.relations)}});

test('composição de regras: paralelo em transição e repetição',()=>{assert.equal(parseScripton('BPM120;4R-1;{[4c4 8e4] 4g4}').total,'1/4');const r=parseScripton('BPM120;4R-1;tS{4e4 4g4}^2');assert.equal(r.total,'1/2');assert.equal(r.relations.length,2)});

test('figura racional, abreviação unitária e redução',()=>{for(const [f,v] of [['4','1/4'],['1/4','1/4'],['2/8','1/4'],['3/8','3/8'],['3/16','3/16'],['7/32','7/32'],['12','1/12'],['20','1/20'],['40','1/40'],['3/2','3/2']]){const source='BPM120;'+f+'R4;4c4';const r=parseScripton(source);assert.equal(r.figure,v);assert.equal(r.total,'1/2');for(const output of [expandScripton(source),normalizeScripton(source)])assert.equal(parseScripton(output).figure,v)}});
test('ponto e figuras inválidas rejeitados',()=>{for(const f of ['4.','0','0/8','3/0','-3/8'])assert.throws(()=>parseScripton('BPM120;'+f+'R4;4c4'))});
test('métrica racional e domínio independentes',()=>{const r=parseScripton('BPM120;3/8R-12;K6c8;4c4');assert.equal(r.figure,'3/8');assert.equal(r.measure,'1');assert.equal(r.total,'1/8')});

import {lex,parse,resolve,validate,normalize,compact,compare,Scripton} from '../src/index.js';
test('API modular',()=>{assert.equal(Scripton.resolve,resolve);assert.equal(lex('4c4').map(t=>t.text).join(''),'4c4');assert.equal(parse('BPM120;4c4').body[0].kind,'tone');assert.equal(resolve(parse('BPM120;4c4')).total,'1/8')});
test('normalização divisiva condicionada',()=>{const n=normalize('BPM120;4R8;2e4 1d4',{domain:'divisive'});assert.equal(n.ok,true);assert.equal(resolve(n.source).total,'3/16');assert.equal(normalize('BPM120;4R4;3c4',{domain:'divisive'}).ok,false)});
test('compactação conservadora',()=>{const s='BPM120;4R4;4c4 4d4 4e4 4f4';const c=compact(s);assert.ok(c.length<s.length);assert.equal(compare(s,c).status,'equivalent')});
test('seleção implícita e dupla',()=>{assert.equal(resolve('BPM120;I(suave);X(alegre);ix(4c4)').events[0].intention,'suave');assert.equal(validate('BPM120;i(4c4)').ok,false)});
test('razão dedutível',()=>assert.equal(resolve('BPM120 UPM480 +4c4').ratio,'4'));

test('U opcional e antecipado',()=>{for(const s of ['BPM120;4R4;4c4','BPM120;4R4;U(flauta);4c4']){const r=resolve(s);assert.equal(r.events[0].instrument,null);assert.equal(r.events[0].instrumentSuppressed,false)}assert.equal(resolve('BPM120;4R4;u(4c4) U(flauta)').events[0].instrument,'flauta')});
test('U escopo e supressão',()=>{const r=resolve('BPM120;4R4;U(a,b);u1(4c4 u0(4d4 u2(4e4)) 4f4)');assert.deepEqual(r.events.map(e=>e.instrument),['a',null,'b','a']);assert.deepEqual(r.events.map(e=>e.instrumentSuppressed),[false,true,false,false]);assert.equal(r.total,'2')});
test('U independente de I X T S e paralelo',()=>{const r=resolve('BPM120;4R4;U(bumbo,flauta);S(4(c d)2);[u1 s1 u2 ix1 ts(4ceg4)] I(suave) X(alegre)');assert.deepEqual(r.events.map(e=>e.instrument),['bumbo','bumbo','flauta']);assert.deepEqual(r.events.map(e=>e.tones),[['c2'],['d2'],['c4','e4','g4']]);assert.equal(r.events[2].intention,'suave');assert.equal(r.events[2].expression,'alegre');assert.deepEqual(r.events[2].techniques,['staccato']);assert.equal(r.total,'1')});
test('U diagnósticos e pausa',()=>{for(const s of ['U(a,b);u(4c4)','U(a);u2(4c4)','U(a);u1(4p)','U(a,b);u1 u2 (4c4)','U(a);U(b);4c4','U();4c4','u1(4c4)'])assert.equal(validate('BPM120;4R4;'+s).ok,false,s);assert.equal(resolve('BPM120;4R4;U(a);u1(4(c p d)4)').events[1].instrument,null);assert.equal(resolve('BPM120;4R4;u0(4c4)').events[0].instrumentSuppressed,true)});
test('U transformação e comparação',()=>{const s='BPM120;4R-1;U(a,b);u1(4c4 u0(4d4) u2(8e4))';for(const f of [expandScripton,normalizeScripton])assert.equal(compare(s,f(s)).status,'equivalent');const n=normalize(s,{domain:'divisive'});assert.ok(n.ok);assert.equal(compare(s,n.source).status,'equivalent');assert.equal(compact(s),s);assert.equal(compare('BPM120;4R4;U(a);u1(4c4)','BPM120;4R4;U(b);u1(4c4)').status,'different');assert.equal(compare('BPM120;4R4;4c4','BPM120;4R4;u0(4c4)').status,'different')});
test('U relação',()=>{const s='BPM120;4R4;U(a,b);u1 tS{4c4 u2(4d4)}';const r=resolve(s);assert.equal(r.relations[0].instrument,'a');assert.deepEqual(r.events.map(e=>e.instrument),['a','b']);assert.deepEqual(resolve(expandScripton(s)).relations,r.relations)});

const KHEAD='BPM120;4R4;K4c4;';
const context=e=>e.key?[e.key.mode,e.key.tonic,e.key.numerator,e.key.denominator,e.measure]:null;
const C4=['major','c',4,4,'2'], C3=['major','c',3,4,'3/2'], A2=['minor','a',2,4,'1'];
const observable=r=>({total:r.total,events:r.events.map(e=>[e.at,e.duration,e.tones,e.path,context(e),e.instrument,e.instrumentSuppressed,e.intention,e.expression,e.techniques]),relations:r.relations});
test('K local: restauração imediata e alturas/tempo intactos',()=>{
 const r=parseScripton(KHEAD+'K3c4(4c4 k2a4(4d4) 4e4) 4f4');
 assert.deepEqual(r.events.map(context),[C3,A2,C3,C4]);
 assert.deepEqual(r.events.map(e=>e.tones),[['c4'],['d4'],['e4'],['f4']]);
 assert.deepEqual(r.events.map(e=>e.duration),Array(4).fill('1/2'));assert.equal(r.total,'2');assert.equal(r.measure,'2');
});
test('K local: declaração global antecipada, ausência global e figura ausente',()=>{
 let r=parseScripton('BPM120;4R4;K3c4(4c4) 4d4 K4c4');assert.deepEqual(r.events.map(context),[C3,C4]);
 r=parseScripton('BPM120;4R4;K3c4(4c4) 4d4');assert.equal(r.key,null);assert.deepEqual(r.events.map(context),[C3,null]);
 r=parseScripton('BPM120;R4;K3c4(4p)');assert.equal(r.events[0].key.numerator,3);assert.equal(r.events[0].measure,null);
});
test('K local: paralelo, S antecipado, repetição e pausa',()=>{
 const r=parseScripton(KHEAD+'[K3c4(s1)^2 k2a4(4e4)] 4f4 S(4p 4c4)');
 assert.deepEqual(r.events.map(context),[C3,C3,C3,C3,A2,C4]);assert.deepEqual(r.events.map(e=>e.at),['0','1/2','1','3/2','0','2']);assert.equal(r.total,'5/2');
});
test('K local: qualificação relacional e independência de I/U',()=>{
 const s=KHEAD+'I(accelerando);U(flauta);i1 u1 K3c4{4c4 k2a4(4d4)} 4e4';
 const r=parseScripton(s);assert.deepEqual(r.events.map(context),[C3,A2,C4]);assert.deepEqual(context(r.relations[0]),C3);assert.deepEqual(r.events.map(e=>e.instrument),['flauta','flauta',null]);assert.deepEqual(r.events.map(e=>e.intention),['accelerando','accelerando',null]);assert.equal(r.total,'3/2');
});
test('K local: expansão e normalização preservam contextos e relações',()=>{
 const s=KHEAD+'U(flauta,caixa);S(4p 4c4);[u1 K3c4(s1)^2 k2a4(u2(4e4))] K3c4{4c4 k2a4(4d4)} 4g4';
 const r=parseScripton(s);
 for(const f of [expandScripton,normalizeScripton])assert.deepEqual(observable(parseScripton(f(s))),observable(r),f(s));
});
test('K local: conflitos globais, fronteira e forma incompleta',()=>{
 for(const s of ['K3c4 4c4','(K3c4 4c4)','K0c4(4c4)','K3c0(4c4)','K3c4()','K3c4(4c4','K:3c4(4c4)','K3c4;4c4','K3/4(4c4)'])assert.throws(()=>parseScripton(KHEAD+s),s);
 assert.equal(parseScripton('BPM120;4R4;K3c4 (4c4)').events[0].key.numerator,3);
});
test('U: antecipação, supressão, escopos e diagnósticos no núcleo',()=>{
 const r=parseScripton(KHEAD+'u1(4c4 u0(4p 4d4 u2(4e4)) 4f4) U(flauta,caixa)');
 assert.deepEqual(r.events.map(e=>e.instrument),['flauta',null,null,'caixa','flauta']);assert.deepEqual(r.events.map(e=>e.instrumentSuppressed),[false,true,true,false,false]);
 for(const f of [expandScripton,normalizeScripton])assert.deepEqual(observable(parseScripton(f(r.source))),observable(r));
 for(const s of ['U(flauta,caixa);u(4c4)','U(flauta);u2(4c4)','U(flauta);u1(4p)','U(flauta,caixa);u1 u2 (4c4)','U();4c4','u1(4c4)'])assert.throws(()=>parseScripton(KHEAD+s),s);
});
test('K local: normalização divisiva, comparação e compactação conservadora',()=>{
 const s=KHEAD+'K3c4(4c4 4d4) 4e4';const n=normalize(s,{domain:'divisive'});assert.ok(n.ok);assert.equal(compare(s,n.source).status,'equivalent');
 assert.equal(compare(s,KHEAD+'4c4 4d4 4e4').status,'different');
 assert.equal(compare(s,compact(s)).status,'equivalent');assert.equal(compact(s),s);
});

test('adensamento por escopos: repetições de blocos e herança preservando U/K e técnicas',()=>{
 const phrase='[K3c4(2c4 2d4 2e4 2f4) (ts(4g3) 4a3)]';
 const s='BPM120;4R4;K4c4;U(flauta);u1('+Array(4).fill(phrase).join(' ')+')';
 const c=compact(s);assert.ok(c.length<s.length);assert.ok(c.includes('^4'));assert.equal(compare(s,c).status,'equivalent');assert.equal(resolve(c).events.length,24);
});
test('adensamento não confunde repetição e sustentação nem inventa contexto',()=>{
 const s='BPM120;4R4;4c4 4c4 4c4 4c4';const c=compact(s);
 assert.equal(compare(s,c).status,'equivalent');assert.equal(resolve(c).events.length,4);
 assert.equal(compare(s,'BPM120;4R4;16c4').status,'different');
 const rel='BPM120;4R4;tS{4c4 4d4 4e4}';
 assert.equal(compare(rel,compact(rel)).status,'equivalent');assert.equal(resolve(compact(rel)).relations[0].states.length,3);
});
