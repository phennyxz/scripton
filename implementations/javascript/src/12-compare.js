// Conservative comparison: do not certify unsupported equivalence of different relation trees.
const stable=v=>JSON.stringify(v);
export function compareResolved(a,b){
 const view=r=>({bpm:r.bpm,figure:r.figure,key:r.key,total:r.total,events:r.events.map(e=>({kind:e.kind,at:e.at,duration:e.duration,path:e.path,tones:e.tones,key:e.key,measure:e.measure,intention:e.intention,expression:e.expression,instrument:e.instrument,instrumentSuppressed:e.instrumentSuppressed,techniques:e.techniques,zeroI:e.selectors.i===0,zeroX:e.selectors.x===0,zeroT:e.techSuppressed})),relations:r.relations});
 const A=view(a),B=view(b);
 if(stable(A)===stable(B))return {status:'equivalent',profile:'nominal-observable',scopeProof:'not universal'};
 // A change of branch path or relationship grouping alone may be semantically equivalent.
 const basic=r=>({total:r.total,events:r.events.map(e=>[e.kind,e.at,e.duration,e.tones])});
 if(stable(basic(a))!==stable(basic(b)))return {status:'different',reason:'Diferença de eventos nominais ou ordem observável'};
 if(stable([a.key,a.events.map(e=>[e.key,e.measure])])!==stable([b.key,b.events.map(e=>[e.key,e.measure])]))return {status:'different',reason:'Contexto métrico ou tonal distinto'};
 if(stable(a.events.map(e=>[e.instrument,e.instrumentSuppressed]))!==stable(b.events.map(e=>[e.instrument,e.instrumentSuppressed])))return {status:'different',reason:'Designação instrumental ou supressão distinta'};
 return {status:'indeterminate',reason:'Escopos, metadados ou relações requerem comparação adicional'};
}
