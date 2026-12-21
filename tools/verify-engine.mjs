import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve as pathResolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import * as reference from '../implementations/javascript/src/index.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const dist=join(root,'implementations/javascript/dist');
const lock=JSON.parse(readFileSync(join(dist,'engine-lock.json'),'utf8'));
const sha256=b=>createHash('sha256').update(b).digest('hex');
const gitBlob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
assert.equal(lock.implementationVersion,JSON.parse(readFileSync(join(root,'package.json'),'utf8')).version);
const sourceDir='implementations/javascript/src/';
const sourcePaths=readdirSync(join(root,sourceDir)).filter(f=>f.endsWith('.js')).map(f=>sourceDir+f).sort();
assert.deepEqual(Object.keys(lock.sourceGitBlobs).sort(),sourcePaths);
for(const p of sourcePaths)assert.equal(gitBlob(readFileSync(join(root,p))),lock.sourceGitBlobs[p],p+' changed: regenerate and revalidate official distribution');
const bundle=process.argv[2]?pathResolve(process.argv[2]):join(dist,lock.bundle);
assert.equal(sha256(readFileSync(join(dist,lock.bundle))),lock.sha256,'official bundle mismatch');
assert.equal(sha256(readFileSync(bundle)),lock.sha256,'consumer must update to the official reference engine');
if(process.argv[3])assert.deepEqual(JSON.parse(readFileSync(process.argv[3],'utf8')),lock,'consumer lock differs from official baseline');
const candidate=await import(pathToFileURL(bundle).href);
assert.deepEqual(Object.keys(candidate).sort(),Object.keys(reference).sort());
function* walk(dir){for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())yield* walk(p);else if(p.endsWith('.ston'))yield p}}
let valid=0,invalid=0;
for(const p of walk(join(root,'examples'))){
 const source=readFileSync(p,'utf8'),expected=reference.validate(source),actual=candidate.validate(source);
 assert.equal(expected.ok,!p.includes('/invalid/'),p+' expected corpus classification');
 assert.deepEqual(actual,expected,p+' distribution differs from reference');
 if(expected.ok){assert.deepEqual(candidate.resolve(source),reference.resolve(source),p);valid++}else invalid++;
}
assert.ok(valid>=54&&invalid>=5,'canonical corpus must not disappear');
console.log('PASS: official engine identity; '+valid+' valid / '+invalid+' invalid canonical STON fixtures match exactly.');
