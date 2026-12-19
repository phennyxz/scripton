import {fail} from './rational.js';
export function inherit(n,env){
 return {...env,sign:n.sign??env.sign,magnitude:n.magnitude??env.magnitude,octave:n.octave??env.octave,key:n.key??env.key??null};
}
export function resolveHeights(n,e){
 const pitches=[],tones=[];
 if(n.kind==='tone')for(const group of n.groups){
 const o=group.octave??e.octave;if(o===null||o===undefined)fail('Oitava ausente');
 for(const t of group.tones){tones.push(t+o);const p=(o+1)*12+"cCdDefFgGaAb".indexOf(t);pitches.push(Number.isSafeInteger(p)?p:null)}
 }return {pitches,tones};
}
