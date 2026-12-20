import {fail,q,add,mul,div,cmp,fmt,rational} from './rational.js';
import {inherit,resolveHeights} from './05-inheritance.js';
import {modifiers} from './06-modifiers.js';
export function resolveTime({body,defs}, {bpm,upm,defaultSign,key=null,ratio}, {identity,techIdentity}){
  const events=[], relations=[];let expanded=0;
  const zero=q(0n);
  const measure=key=>key&&ratio?.figure&&bpm?fmt(div(mul(q(BigInt(key.numerator),BigInt(key.denominator)),div(q(60n),bpm)),rational(ratio.figure))):null;
  function run(n,at,env,path,depth=0){
    if(depth>120||++expanded>20000)fail("Limite de expansão experimental","CAPACIDADE");
    const e=modifiers(n,inherit(n,env));
    const hasMods=Object.keys(n.mods).length>0||(n.techniques||[]).length>0, before=events.length;let duration=zero;
    const rep=n.repeat??1;if(rep>20000)fail("Repetição acima do limite experimental","CAPACIDADE");
    for(let j=0;j<rep;j++){
      if(++expanded>20000)fail("Limite de expansão experimental","CAPACIDADE");
      const start=add(at,duration);let d=zero;
      if(n.kind==="ref")d=run(defs[n.index-1],start,e,path,depth+1);
      else if(n.kind==="relation"||n.kind==="seq"){
        const states=[];for(const child of n.children){const origin=add(start,d), first=events.length;const length=run(child,origin,e,path,depth+1);states.push({at:fmt(origin),duration:fmt(length),eventIndices:Array.from({length:events.length-first},(_,k)=>first+k)});d=add(d,length)}
        if(n.kind==="relation")relations.push({kind:"transition",key:e.key,measure:measure(e.key),instrument:identity("u",e.mods.u),instrumentSuppressed:e.mods.u===0,at:fmt(start),duration:fmt(d),states,techniques:e.techniques.map(techIdentity),techniqueCodes:e.techniques.slice()});
      }
      else if(n.kind==="par"){for(let k=0;k<n.children.length;k++){const a=run(n.children[k],start,e,path+"."+(k+1),depth+1);if(cmp(a,d)>0n)d=a}}
      else{
        if(!e.magnitude)fail("Temporizador ausente");if(!e.sign)fail("Domínio temporal indeterminado");
        if(e.sign===1){if(!upm)fail("UPM não definida");d=div(q(60n*BigInt(e.magnitude)),upm)}
        else{if(!bpm)fail("BPM não definida");d=div(q(60n),mul(bpm,q(BigInt(e.magnitude))))}
        const {pitches,tones}=resolveHeights(n,e);
        events.push({kind:n.kind,at:start,duration:d,path,pitches,tones,key:e.key,measure:measure(e.key),intention:identity("i",e.mods.i),expression:identity("x",e.mods.x),instrument:n.kind==="tone"?identity("u",e.mods.u):null,instrumentSuppressed:e.mods.u===0,techniques:e.techniques.map(techIdentity),techniqueCodes:e.techniques,selectors:e.mods,techSuppressed:e.techSuppressed,sign:e.sign,magnitude:String(e.magnitude)});
      }
      duration=add(duration,d);
    }
    if(hasMods&&!events.slice(before).some(v=>v.kind==="tone"))fail("Modificador sem objeto tonal");
    return duration;
  }
  let total=zero;for(const n of body)total=add(total,run(n,total,{sign:defaultSign,magnitude:null,octave:null,key,mods:{}},"1"));

 return {events,relations,total};
}
