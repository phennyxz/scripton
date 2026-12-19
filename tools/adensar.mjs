#!/usr/bin/env node
import fs from 'node:fs';
import {compact,compare} from '../implementations/javascript/src/index.js';
const [, , input, flag, output] = process.argv;
if(!input||flag!=='--output'||!output||process.argv.length!==5){
 console.error('Uso: node tools/adensar.mjs entrada.scripton --output saida.scripton');process.exit(2);
}
try{
 const source=fs.readFileSync(input,'utf8'),candidate=compact(source);
 const proof=compare(source,candidate);
 if(proof.status!=='equivalent')throw Error('Equivalência nominal não demonstrada');
 fs.writeFileSync(output,candidate,{flag:'wx'});
 console.log(JSON.stringify({original:source.length,adensado:candidate.length,comparison:proof}));
}catch(e){console.error(e.message);process.exitCode=1;}
