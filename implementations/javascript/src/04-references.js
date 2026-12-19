import {fail} from './rational.js';
export function references({globals,defs,body}){
  const visit=(node,fn)=>{fn(node);for(const child of node.children||[])visit(child,fn)};
  const descriptors={i:globals.get("I")||[],x:globals.get("X")||[],u:globals.get("U")||[]}; const official={i:{i:"intensificar",d:"atenuar",m:"enfatizar",c:"cantabile",l:"leveza",s:"sustentar",b:"vigor",f:"ímpeto",e:"espressivo",r:"moderar"},x:{a:"alegre",t:"triste",s:"sereno",d:"doce",m:"majestoso",g:"brincalhão",p:"apaixonado",i:"inquieto",h:"heroico",n:"melancólico",f:"furioso",r:"gracioso",o:"solene",u:"misterioso",l:"lamentoso",x:"sinistro"},t:{s:"staccato",v:"vibrato",t:"tremolo",S:"slide",l:"legato",p:"pizzicato",a:"acento",m:"marcato",n:"tenuto",g:"glissando",r:"trinado",h:"harmônico",P:"portamento"}}; const identity=(k,v)=>{if(v===undefined||v===0)return null;if(v==="implicit"){if(descriptors[k].length!==1)fail("Seleção implícita irresolúvel: "+k);v=1;}const x=typeof v==="number"?descriptors[k][v-1]:official[k]?.[v];if(!x)fail("Seletor inválido: "+k+v);return x}; const techIdentity=v=>{const x=/^\d+$/.test(v)?(globals.get("T")||[])[Number(v)-1]:official.t[v];if(!x)fail("Técnica inexistente: t"+v);return x};
  const checked=new Set(), visiting=new Set();
  function validateRef(n){
    if(n.kind==="ref")checkDef(n.index);
    for(const k of ["i","x","u"])identity(k,n.mods[k]);for(const v of n.techniques||[])if(v!=="0")techIdentity(v);
  }
  function checkDef(n){if(n<1||n>defs.length)fail("Referência s"+n+" inexistente");if(visiting.has(n))fail("Ciclo em S: s"+n);if(checked.has(n))return;visiting.add(n);visit(defs[n-1],validateRef);visiting.delete(n);checked.add(n)}
  defs.forEach((_,j)=>checkDef(j+1));body.forEach(n=>visit(n,validateRef));

 return {identity,techIdentity};
}
