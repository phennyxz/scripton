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
