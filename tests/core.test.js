import test from 'node:test';import assert from 'node:assert/strict';import {parseScripton,expandScripton,normalizeScripton} from '../src/core.js';
const input='BPM120;4R-1;ts(4(e f 8(d a))4)';
test('exemplo manual',()=>{const r=parseScripton(input);assert.equal(r.total,'3/8');assert.deepEqual(r.events.map(e=>e.duration),['1/8','1/8','1/16','1/16']);assert.deepEqual(r.events.map(e=>e.techniques),Array(4).fill(['staccato']));});
test('expansão e normalização',()=>{for(const src of [expandScripton(input),normalizeScripton(input)]){const r=parseScripton(src);assert.equal(r.total,'3/8');assert.deepEqual(r.events.map(e=>e.tones),[['e4'],['f4'],['d4'],['a4']]);}});
test('oitavas negativas e tempo exato',()=>{const r=parseScripton('BPM120 R4 9007199254740993c-1');assert.equal(r.total,'9007199254740993/8');assert.deepEqual(r.events[0].tones,['c-1']);});
test('supressão',()=>{const r=parseScripton('BPM120 R4 ts(4c4 t0(4d4 tv(4e4)) 4f4)');assert.deepEqual(r.events.map(e=>e.techniques),[['staccato'],[],['vibrato'],['staccato']]);});
test('listas fechadas',()=>{assert.throws(()=>parseScripton('BPM120 R4 T: legato; t1(4c4)'));assert.equal(parseScripton('BPM120 R4 T(legato) t1(4c4)').events[0].techniques[0],'legato');});
test('transição conserva duração nominal e relações',()=>{const r=parseScripton('BPM120;4R-1;tS{4e4 4g4} 4a4');assert.equal(r.total,'3/8');assert.equal(r.events[2].at,'1/4');assert.equal(r.relations.length,1);assert.equal(r.relations[0].duration,'1/4');for(const f of [expandScripton,normalizeScripton]){const out=f(r.source);assert.ok(out.includes('{'));assert.deepEqual(parseScripton(out).relations,r.relations)}});

test('composição de regras: paralelo em transição e repetição',()=>{assert.equal(parseScripton('BPM120;4R-1;{[4c4 8e4] 4g4}').total,'1/4');const r=parseScripton('BPM120;4R-1;tS{4e4 4g4}^2');assert.equal(r.total,'1/2');assert.equal(r.relations.length,2)});
