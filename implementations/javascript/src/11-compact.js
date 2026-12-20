// Bounded, conservative structural candidate generator. No musical inference.
export function compactCandidate(source,result,compare){
 const g=result.declarations;
 const key=k=>k?(k.mode==='major'?'K':'k')+k.numerator+k.tonic+k.denominator:'';
 const fraction=g.R?.figure?.split('/');
 const figure=fraction?(fraction[0]==='1'?(fraction[1]??'1'):fraction.length===1?fraction[0]+'/1':fraction.join('/')):'';
 const header=[];
 for(const k of ['BPM','UPM'])if(g[k])header.push(k+g[k]);
 if(g.R)header.push(figure+'R'+(g.R.sign<0?'-':'')+g.R.value);
 if(g.K)header.push(key(g.K));
 for(const k of ['I','X','T','U'])if(g[k])header.push(k+'('+g[k].join(',')+')');
 const prefix=n=>(n.sign===-1?'-':n.sign===1?'+':'')+(n.magnitude??'');
 const suffix=n=>n.octave??'';
 const mods=n=>Object.entries(n.mods||{}).map(([k,v])=>k+(v==='implicit'?'':v)).join(' ');
 const simple=n=>['tone','pause'].includes(n.kind)&&n.magnitude!=null&&!n.repeat&&!n.key&&!Object.keys(n.mods||{}).length&&!n.techniques?.length;
 const octave=n=>n.kind==='tone'&&n.groups.every(x=>x.octave!=null&&x.octave===n.groups[0].octave)?n.groups[0].octave:null;
 const note=n=>n.kind==='pause'?'p':n.groups.map(x=>x.tones+(x.octave??'')).join('');
 function render(options){
  function list(nodes,allow=true){
   const entries=nodes.map(emit);
   if(!allow)return entries.join(' ');
   const tokens=[];
   for(let i=0;i<nodes.length;){
    // Choose repeated exact textual sublists; no merging of attacks.
    let best=null;
    if(options.repeat){
     for(let width=1;width<=Math.min(64,Math.floor((entries.length-i)/2));width++){
      const seed=entries.slice(i,i+width);
      let count=1;
      while(i+(count+1)*width<=entries.length&&seed.every((v,k)=>v===entries[i+count*width+k]))count++;
      if(count<2)continue;
      const raw=entries.slice(i,i+count*width).join(' ');
      // Parentheses avoid changing modifier/repetition binding or parallel paths.
      const candidate='('+seed.join(' ')+')^'+count;
      const gain=raw.length-candidate.length;
      if(gain>0&&(!best||gain>best.gain))best={candidate,count:count*width,gain};
     }
    }
    if(options.heredity&&simple(nodes[i])){
     let end=i+1;
     while(end<nodes.length&&simple(nodes[end])&&prefix(nodes[end])===prefix(nodes[i]))end++;
     if(end-i>1){
      const run=nodes.slice(i,end),o=octave(run.find(x=>x.kind==='tone')??run[0]);
      const common=o!==null&&run.every(x=>x.kind==='pause'||octave(x)===o);
      const inner=run.map(x=>common&&x.kind==='tone'?x.groups.map(g=>g.tones).join(''):note(x)).join(' ');
      const candidate=prefix(run[0])+'('+inner+')'+(common?o:'');
      const gain=entries.slice(i,end).join(' ').length-candidate.length;
      if(gain>0&&(!best||gain>best.gain))best={candidate,count:end-i,gain};
     }
    }
    if(best){tokens.push(best.candidate);i+=best.count;}
    else tokens.push(entries[i++]);
   }
   return tokens.join(' ');
  }
  function emit(n){
   let s;
   if(n.kind==='ref')s='s'+n.index;
   else if(n.kind==='tone'||n.kind==='pause')s=prefix(n)+note(n);
   else{
    const [l,r]=n.kind==='seq'?['(',')']:n.kind==='par'?['[',']']:['{','}'];
    s=prefix(n)+l+list(n.children,n.kind==='seq')+r+suffix(n);
   }
   if(n.key)s=key(n.key)+s;
   if(n.techniques?.length){
    // Existing parser binds techniques to delimiters. Do not expand relations.
    s='t'+n.techniques.join('')+(/^[([{]/.test(s)?s:'('+s+')');
   }
   if(mods(n))s=mods(n)+' '+s;
   if(n.repeat)s+='^'+n.repeat;
   return s;
  }
  const h=[...header];
  if(result.definitions.length)h.push('S('+result.definitions.map(d=>list(d.children)).join(',')+')');
  return h.join(';')+';'+list(result.ast);
 }
 // Preserve exact source unless a strictly shorter candidate passes the
 // nominal-observable comparison. No assertion of universal equivalence.
 let best=source;
 for(const options of [{repeat:true,heredity:true},{repeat:true,heredity:false},{repeat:false,heredity:true},{repeat:false,heredity:false}]){
  const candidate=render(options);
  if(candidate.length<best.length&&compare(source,candidate).status==='equivalent')best=candidate;
 }
 return best;
}
