import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';import {spawnSync,execFileSync} from 'node:child_process';import {createHash} from 'node:crypto';
const manifest=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),target=path.resolve(process.argv[3]),corpus=path.resolve(process.argv[4]);
const git=(d,...a)=>execFileSync('git',['-C',d,...a],{encoding:'utf8'}).trim();
if(git(target,'rev-parse','HEAD')!==manifest.targetCommit||git(corpus,'rev-parse','HEAD')!==manifest.corpus.commit)throw Error('revision mismatch');
const api=await import(pathToFileURL(path.join(target,'implementations/javascript/src/index.js')).href);
const out=path.resolve('experiment-results');fs.mkdirSync(out,{recursive:true});
const sort=x=>x.map(a=>JSON.stringify(a)).sort();
const rows=[];
for(const c of manifest.cases){const row={id:c.id,scope:c.scope,expected:{total:c.total,events:c.events}};try{
 const file=path.join(corpus,c.path);if(git(corpus,'hash-object',file)!==c.blob)throw Error('blob mismatch');
 row.sha256=createHash('sha256').update(fs.readFileSync(file)).digest('hex');
 const dest=path.join(out,c.id+'.scripton'),report=path.join(out,c.id+'.conversion.json');
 const r=spawnSync('python',[path.join(target,'converters/musicxml/convert.py'),file,'--bpm','120','--assume-mode','major','--output',dest,'--report',report],{encoding:'utf8',timeout:60000});
 row.stderr=r.stderr;row.exit=r.status;
 if(r.error||r.signal||r.status===null)throw Error(String(r.error||r.signal||'no exit status'));
 if(c.expected==='reject_microtones'){row.guard=r.status!==0&&/microton|microtom|altera/i.test(r.stderr)?'PASS':'FAIL';row.status='OUT_OF_SCOPE';}
 else if(r.status!==0){row.status='FAIL';row.stage='converter';}
 else{const s=fs.readFileSync(dest,'utf8'),v=api.resolve(s);row.observed={total:v.total,events:v.events.flatMap(e=>e.pitches.map(p=>[p,e.at,e.duration]))};row.status=v.total===c.total&&JSON.stringify(sort(row.observed.events))===JSON.stringify(sort(c.events))?'PASS':'FAIL';row.stage='nominal';}
}catch(e){row.status='BLOCKED';row.error=String(e);}
 rows.push(row);console.log('EXP001B2 '+JSON.stringify(row));}
const counts=Object.fromEntries(['PASS','FAIL','BLOCKED','OUT_OF_SCOPE'].map(s=>[s,rows.filter(r=>r.status===s).length]));
fs.writeFileSync(path.join(out,'exp001-b2.json'),JSON.stringify({manifestHash:createHash('sha256').update(fs.readFileSync(process.argv[2])).digest('hex'),target:manifest.targetCommit,corpus:manifest.corpus,counts,rows},null,2));console.log('EXP001B2_SUMMARY '+JSON.stringify(counts));if(rows.some(r=>r.status==='FAIL'||r.status==='BLOCKED'||r.guard==='FAIL'))process.exitCode=1;
