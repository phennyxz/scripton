// A bounded conservative candidate generator, not a global optimizer.
export function compactCandidate(source,result,compare){
 if(result.relations.length||result.events.some(e=>e.techniques.length||e.intention||e.expression||Object.keys(e.selectors).length||e.techSuppressed||e.path!=="1"||e.kind!=="tone"||e.tones.length!==1))return source;
 if(result.ast.some(n=>n.kind!=="tone"||n.repeat||Object.keys(n.mods||{}).length||n.techniques.length))return source;
 const first=result.events[0];if(!first)return source;
 const suffix=/^-?\d+$/.exec(first.tones[0].slice(1))?.[0];
 if(suffix===undefined||!result.events.every(e=>e.sign===first.sign&&e.magnitude===first.magnitude&&e.tones[0].slice(1)===suffix))return source;
 const split=source.lastIndexOf(';');if(split<0)return source;
 const candidate=source.slice(0,split+1)+(first.sign<0?'-':'+')+first.magnitude+'('+result.events.map(e=>e.tones[0][0]).join(' ')+')'+suffix;
 return candidate.length<source.length&&compare(source,candidate).status==='equivalent'?candidate:source;
}
