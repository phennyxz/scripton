#!/usr/bin/env node
import fs from 'node:fs';
import {resolve} from '../implementations/javascript/src/index.js';
export function verify(source, report){
 const result=resolve(source);
 const key=k=>k?(k.mode==='major'?'K':'k')+k.numerator+k.tonic+k.denominator:null;
 const view=e=>[e.tone,e.at,e.duration,e.key,e.instrument,e.techniques];
 const expected=report.expected_notes.map(view);
 const observed=result.events.flatMap(e=>e.tones.map(tone=>view({...e,tone,key:key(e.key)})));
 const sig=items=>items.map(x=>JSON.stringify(x)).sort().join('\n');
 if(sig(expected)!==sig(observed)||report.duration!==result.total)throw Error('Eventos/duração divergem do relatório da extração');
 return {notes:observed.length,total:result.total,status:'matched-extraction'};
}
if(import.meta.url===new URL(process.argv[1], 'file:').href){
 try{
  if(process.argv.length!==4)throw Error('Uso: node tools/verificar-importacao.mjs fonte.scripton relatorio.json');
  console.log(JSON.stringify(verify(fs.readFileSync(process.argv[2],'utf8'),JSON.parse(fs.readFileSync(process.argv[3],'utf8')))));
 }catch(e){console.error(e.message);process.exitCode=1;}
}
