export function serialize(r, mode='explicit', divisors=[]){
 const normalized=mode==='multiplicative',negative=mode==='divisive',g=r.declarations;
 const header=[];
 if(r.bpm)header.push("BPM"+r.bpm);
 if(normalized||r.upm)header.push("UPM"+(normalized?r.normalizedUpm:r.upm));
 const figure=g.R?.figure;let fig="";
 if(figure){const [a,b="1"]=figure.split("/");fig=a==="1"?b:a+"/"+b}
 if(normalized&&r.normalizedRatio)header.push(fig+"R"+r.normalizedRatio);
 else if(!normalized&&g.R)header.push(fig+"R"+(negative||g.R.sign<0?"-":"")+g.R.value);
 else if(negative&&r.ratio)header.push("R-"+r.ratio);
 if(r.key)header.push((r.key.mode==="major"?"K":"k")+r.key.numerator+r.key.tonic+r.key.denominator);
 for(const k of ["I","X","T","U"])if(g[k])header.push(k+"("+g[k].join(",")+")");
 let cursor=0;
 function emit(n,env){
  const e={sign:n.sign??env.sign,magnitude:n.magnitude??env.magnitude,octave:n.octave??env.octave};
  const mods=Object.entries(n.mods||{}).map(([k,v])=>k+(v==="implicit"?1:v));
  const tech=n.techniques?.length?"t"+n.techniques.join(""):"";
  const output=[];
  for(let j=0;j<(n.repeat??1);j++){
   let v;
   if(n.kind==="ref")v=emit(r.definitions[n.index-1],e);
   else if(n.kind==="seq"||n.kind==="par"||n.kind==="relation")v=(n.kind==="seq"?"(":n.kind==="par"?"[":"{")+n.children.map(c=>emit(c,e)).join(" ")+(n.kind==="seq"?")":n.kind==="par"?"]":"}");
   else {const event=r.events[cursor++];const duration=normalized?"+"+event.length:negative?"-"+divisors[cursor-1]:(e.sign<0?"-":"+")+e.magnitude;v=duration+(n.kind==="pause"?"p":n.groups.map(p=>p.tones+(p.octave??e.octave)).join(""));}
   if(n.key)v=(n.key.mode==="major"?"K":"k")+n.key.numerator+n.key.tonic+n.key.denominator+v;
   if(tech)v=tech+(v.startsWith("(")||v.startsWith("[")||v.startsWith("{")?v:"("+v+")");
   if(mods.length)v=mods.join(" ")+" "+v;
   output.push(v);
  }
  return output.length===1?output[0]:"("+output.join(" ")+")";
 }
 return header.join(";")+";"+r.ast.map(n=>emit(n,{sign:r.domain,magnitude:null,octave:null})).join(" ");
}
