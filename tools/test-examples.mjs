import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {resolve,validate,compare} from '../implementations/javascript/src/index.js';

const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const A=json('docs/research/EXP-001-A.json');
const AR=json('docs/research/results/EXP-001-A.json');
let count=0;
function projection(r){return {total:r.total,events:r.events.map(e=>[e.at,e.duration,e.tones]),relations:r.relations.length,instruments:r.events.map(e=>e.instrument),modifiers:r.events.map(e=>[e.intention,e.expression,e.techniques])};}
for(const c of A.cases){
  const dir='examples/experiments/A/';
  const source=read(dir+(c.invalid?'invalid/':'')+c.id+'.scriptn');
  assert.equal(source,c.source,c.id+' source');
  const v=validate(source);
  assert.equal(v.ok,!c.invalid,c.id);
  count++;
  if(c.invalid)continue;
  const record=AR.rows.find(r=>r.id===c.id);
  assert.deepEqual(projection(v.result),record.observed,c.id);
  for(const kind of ['expand','normalize','compact']){
    const s=read(dir+'transformations/'+c.id+'-'+kind+'.scriptn');
    assert.equal(s,record[kind].source);
    assert.deepEqual(projection(resolve(s)),record[kind].observed);
    assert.equal(compare(source,s).status,'equivalent');
    count++;
  }
}
const sig=items=>items.map(x=>JSON.stringify(x)).sort();
for(const group of ['B1','B2']){
  for(const r of json('docs/research/results/EXP-001-'+group+'.json').rows){
    if(r.status!=='PASS')continue;
    const v=resolve(read('examples/experiments/B/'+r.id+'.scriptn'));
    assert.equal(v.total,r.observed.total,r.id);
    assert.deepEqual(sig(v.events.flatMap(e=>e.pitches.map(p=>[p,e.at,e.duration]))),sig(r.observed.events),r.id);
    count++;
  }
}
for(const r of json('examples/music/manifest.json')){
  const s=read('examples/music/'+r.file);
  assert.equal(createHash('sha256').update(s).digest('hex'),r.source_sha256,r.file);
  const v=resolve(s);
  assert.equal(v.total,r.total,r.file);
  assert.equal(v.events.reduce((n,e)=>n+e.tones.length,0),r.notes,r.file);
  count++;
}
assert.equal(compare(read('examples/music/petzold-minueto-sol.scriptn'),read('examples/music/petzold-minueto-sol-adensado.scriptn')).status,'equivalent');
console.log('PASS: '+count+' standalone .scriptn files (including intentional invalid fixtures)');
