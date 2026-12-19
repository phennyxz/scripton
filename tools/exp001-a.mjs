import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';import {isDeepStrictEqual as eq} from 'node:util';import {createHash} from 'node:crypto';import {execFileSync} from 'node:child_process';
const manifest=JSON.parse(fs.readFileSync(process.argv[2],'utf8')), target=path.resolve(process.argv[3]);
const commit=execFileSync('git',['-C',target,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(commit!==manifest.targetCommit)throw Error('target mismatch');
const api=await import(pathToFileURL(path.join(target,'implementations/javascript/src/index.js')).href);
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
function project(r){return {total:r.total,events:r.events.map(e=>[e.at,e.duration,e.tones]),relations:r.relations.length,instruments:r.events.map(e=>e.instrument),modifiers:r.events.map(e=>[e.intention,e.expression,e.techniques])}}
function expected(c,r){return ['total','events','relations','instruments','modifiers'].filter(k=>k in c&&!eq(c[k],r[k]));}
const results=[];
for(const c of manifest.cases){const row={id:c.id,source:c.source,checks:{}};try{
 const v=api.validate(c.source);row.checks.syntax=c.invalid?!v.ok:v.ok;
 if(!c.invalid&&v.ok){const r=project(v.result);row.observed=r;row.differences=expected(c,r);row.checks.expected=row.differences.length===0;
 const hashes=Array.from({length:manifest.repetitions},()=>digest(api.resolve(c.source)));row.hashes=hashes;row.checks.determinism=new Set(hashes).size===1;
 for(const [name,transform] of [['expand',api.expand],['normalize',s=>api.normalize(s).source],['compact',api.compact]]){try{const out=transform(c.source);const obs=project(api.resolve(out));row[name]={source:out,observed:obs,comparison:api.compare(c.source,out).status};row.checks[name]=expected(c,obs).length===0&&row[name].comparison==='equivalent';}catch(e){row[name]={error:String(e)};row.checks[name]=false;}}
 }
 row.status=Object.values(row.checks).every(Boolean)?'PASS':'FAIL';
}catch(e){row.status='BLOCKED';row.error=String(e);}results.push(row);console.log('EXP001 '+JSON.stringify(row));}
const report={manifestHash:createHash('sha256').update(fs.readFileSync(process.argv[2])).digest('hex'),commit,node:process.version,platform:process.platform,arch:process.arch,results,counts:Object.fromEntries(['PASS','FAIL','BLOCKED'].map(s=>[s,results.filter(r=>r.status===s).length]))};fs.mkdirSync('experiment-results',{recursive:true});fs.writeFileSync('experiment-results/exp001-a.json',JSON.stringify(report,null,2));console.log('EXP001_SUMMARY '+JSON.stringify(report.counts));if(results.some(r=>r.status!=='PASS'))process.exitCode=1;
