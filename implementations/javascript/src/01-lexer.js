import {fail} from './rational.js';
export function lex(source){
 if(typeof source!=='string')fail('Fonte deve ser textual');
 if(source.length>100000)fail('Limite de capacidade: fonte','CAPACIDADE');
 const tokens=[];const pattern=/\s+|\d+|[\s\S]/gu;
 for(const match of source.matchAll(pattern)){
  const text=match[0],start=match.index;
  const kind=/^\s+$/.test(text)?'space':/^\d+$/.test(text)?'integer':/^[A-Za-z]$/.test(text)?'letter':'symbol';
  tokens.push({kind,text,start,end:start+text.length});
 }
 tokens.push({kind:'end',text:'',start:source.length,end:source.length});return tokens;
}
