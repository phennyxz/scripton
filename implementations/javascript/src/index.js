import {q,div,mul,rational,fmt,num} from './rational.js';
import {lex} from './01-lexer.js';
import {parse} from './02-parser.js';
import {declarations} from './03-declarations.js';
import {references} from './04-references.js';
import {resolveTime} from './07-time.js';
import {serialize} from './08-explicit.js';
import {grid} from './09-multiplicative.js';
import {divisors} from './10-divisive.js';
import {compactCandidate} from './11-compact.js';
import {compareResolved} from './12-compare.js';
export {lex,parse,declarations,references,resolveTime,grid,divisors,compareResolved};
export {inherit,resolveHeights} from './05-inheritance.js';
export {modifiers} from './06-modifiers.js';
const portable=v=>JSON.parse(JSON.stringify(v,(_,x)=>typeof x==='bigint'?String(x):x));
export function resolve(source){
 const doc=typeof source==='string'?parse(source):source,{globals,body,defs}=doc;
 const env=declarations(globals),{bpm,upm,ratio,r,defaultSign}=env;
 const ref=references(doc),{events,relations,total}=resolveTime(doc,env,ref),g=grid(events,total);
 const key=globals.get("K")||null,figure=ratio?.figure||null;
 const measure=key&&figure&&bpm?div(mul(q(BigInt(key.numerator),BigInt(key.denominator)),div(q(60n),bpm)),rational(figure)):null;
 return {bpm:bpm?fmt(bpm):null,upm:upm?fmt(upm):null,ratio:r?fmt(r):null,domain:defaultSign,figure,key,measure:measure?fmt(measure):null,total:fmt(total),totalSeconds:num(total),mdum:fmt(g.mdum),normalizedUpm:fmt(g.normalizedUpm),normalizedRatio:bpm?fmt(div(g.normalizedUpm,bpm)):null,events:g.events,relations,source:doc.source,ast:portable(body),definitions:portable(defs),declarations:Object.fromEntries(globals)};
}
export function validate(source){try{const result=resolve(source);return {status:'resolved',ok:true,diagnostics:[],result}}catch(e){return {status:e.code??'INVALIDO',ok:false,diagnostics:[{code:e.code??'INVALIDO',message:e.message}]}}}
export function compare(a,b){try{return compareResolved(resolve(a),resolve(b))}catch(e){return {status:'indeterminate',reason:e.message}}}
export function expand(source){return serialize(resolve(source))}
export function normalize(source,{domain='multiplicative'}={}){
 const r=resolve(source);
 if(domain==='multiplicative')return {ok:true,source:serialize(r,domain)};
 if(domain==='divisive'){const d=divisors(r);return d.ok?{ok:true,source:serialize(r,domain,d.values)}:d}
 throw new Error('Domínio de normalização desconhecido');
}
export function compact(source){return compactCandidate(source,resolve(source),compare)}
export const parseScripton=resolve,parseNotam=resolve;
export const expandScripton=expand,normalizeScripton=source=>normalize(source).source;
export const Scripton=Object.freeze({lex,parse,validate,resolve,expand,normalize,compact,compare});
export default Scripton;
