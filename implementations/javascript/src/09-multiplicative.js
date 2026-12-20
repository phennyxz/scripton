import {gcd,q,div,fmt,num} from './rational.js';
export function grid(events,total){
  const values=events.flatMap(e=>[e.at,e.duration]).concat(total).filter(v=>v.n>0n);
  let l=1n;for(const v of values)l=l/gcd(l,v.d)*v.d;
  let g=0n;for(const v of values){const a=v.n*(l/v.d);g=g===0n?a:gcd(g,a)}
  const mdum=q(g,l), normalizedUpm=div(q(60n),mdum);
  const exact=e=>({...e,at:fmt(e.at),duration:fmt(e.duration),seconds:num(e.at),durationSeconds:num(e.duration),step:fmt(div(e.at,mdum)),length:fmt(div(e.duration,mdum))});

 return {mdum,normalizedUpm,events:events.map(exact)};
}
