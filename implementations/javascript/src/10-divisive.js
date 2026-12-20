import {q,div,mul,rational,fmt} from './rational.js';
export function divisors(result){
 if(!result.bpm)return {ok:false,reason:'BPM autoral indisponível'};
 const B=rational(result.bpm),values=result.events.map(e=>div(q(60n),mul(B,rational(e.duration))));
 const incompatible=values.flatMap((v,i)=>v.d===1n?[]:[{index:i,divisor:fmt(v)}]);
 return incompatible.length?{ok:false,reason:'Divisores não inteiros com BPM preservado',incompatible}:{ok:true,values:values.map(fmt)};
}
