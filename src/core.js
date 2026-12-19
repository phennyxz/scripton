// Núcleo experimental independente da interface. Aritmética racional exata em BigInt.
export function parseScripton(source){
  const fail=m=>{throw Error(m)};
  if(typeof source!=="string"||source.length>100000)fail("Fonte ausente ou acima do limite experimental.");
  const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){const t=a%b;a=b;b=t}return a||1n};
  const q=(n,d=1n)=>{if(!d)fail("Denominador zero");if(d<0n){n=-n;d=-d}const g=gcd(n,d);return {n:n/g,d:d/g}};
  const add=(a,b)=>q(a.n*b.d+b.n*a.d,a.d*b.d), mul=(a,b)=>q(a.n*b.n,a.d*b.d), div=(a,b)=>q(a.n*b.d,a.d*b.n), cmp=(a,b)=>a.n*b.d-b.n*a.d;
  const fmt=a=>a.d===1n?String(a.n):a.n+"/"+a.d;
  const num=a=>Number(a.n)/Number(a.d);
  const rational=s=>{if(!/^\d+(?:[./]\d+)?$/.test(s)||s.length>40)fail("Racional inválido: "+s);if(s.includes("/")){const [n,d]=s.split("/");return q(BigInt(n),BigInt(d))}if(s.includes(".")){const [a,b]=s.split(".");return q(BigInt(a+b),10n**BigInt(b.length))}return q(BigInt(s))};
  const positive=(a,label)=>{if(a.n<=0n)fail(label+" deve ser positivo");return a};
  const integer=(s,label)=>{if(!/^\d+$/.test(s)||BigInt(s)<=0n)fail(label+" inválido");const v=Number(s);if(label==="Temporizador")return BigInt(s);if(!Number.isSafeInteger(v))fail("Limite de capacidade: "+label);return v};
  const chrom="cCdDefFgGaAb";
  let i=0, count=0; const spans=[];const globals=new Map(), body=[];
  const ws=()=>{while(i<source.length&&/\s/.test(source[i]))i++};
  const delim=c=>c===undefined||/[\s;(),\[\]{}^]/.test(c);
  const sep=()=>{ws();if(source[i]===":"){i++;ws()}};
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const put=(k,v)=>{if(globals.has(k)&&!same(globals.get(k),v))fail("Declaração global conflitante: "+k);globals.set(k,v)};
  function listText(){if(source[i]!=="(")fail("Lista exige parênteses");const begin=++i;let depth=1;while(i<source.length){const c=source[i++];if(c==="(")depth++;if(c===")"&&!--depth)return source.slice(begin,i-1)}fail("Lista não fechada")}
  function splitList(s){
    const out=[];let start=0;const stack=[];
    for(let j=0;j<s.length;j++){const c=s[j];if(c==="("||c==="["||c==="{")stack.push(c);else if(c===")"||c==="]"||c==="}"){if(stack.pop()!==(c===")"?"(":c==="]"?"[":"{"))fail("Lista desequilibrada")}else if(c===","&&!stack.length){out.push(s.slice(start,j).trim());start=j+1}}
    if(stack.length)fail("Lista desequilibrada");out.push(s.slice(start).trim());if(out.some(v=>!v))fail("Item vazio");return out;
  }
  const localKeyPattern=/^([Kk])(\d+)([cCdDefFgGaAb])(\d+)(?=[([{])/;
  const makeKey=(mode,n,tonic,d)=>({mode:mode==="K"?"major":"minor",tonic,numerator:integer(n,"Numerador"),denominator:integer(d,"Denominador")});
  function declaration(){
    const tail=source.slice(i);
    if(localKeyPattern.test(tail))return false;
    let m=/^(BPM|UPM)(?=\s|:|\d)/.exec(tail);
    if(m){i+=m[0].length;sep();const v=/^\d+(?:[./]\d+)?/.exec(source.slice(i));if(!v)fail("Frequência ausente");i+=v[0].length;if(!delim(source[i]))fail("Fronteira de frequência inválida");put(m[1],fmt(positive(rational(v[0]),m[1])));return true}
    m=/^(\d+(?:\/\d+)?)?R(?=\s|:|[+\-\d])/.exec(tail);
    if(m){i+=m[0].length;sep();const v=/^([+-]?)(\d+(?:[./]\d+)?)/.exec(source.slice(i));if(!v)fail("Razão ausente");i+=v[0].length;if(!delim(source[i]))fail("Fronteira de R inválida");let figure=null;if(m[1]){const [a,b]=m[1].split("/");figure=fmt(positive(b===undefined?q(1n,BigInt(a)):q(BigInt(a),BigInt(b)),"Figura"))}put("R",{value:fmt(positive(rational(v[2]),"R")),sign:v[1]==="-"?-1:1,figure});return true}
    m=/^([Kk])(?=\s|:|\d)/.exec(tail);
    if(m){i++;sep();const v=/^(\d+)([cCdDefFgGaAb])(\d+)/.exec(source.slice(i));if(!v)fail("Compasso/tonalidade inválidos");i+=v[0].length;if(!delim(source[i]))fail("Fronteira métrica inválida");if(source[i]!==undefined&&!/[\s;]/.test(source[i]))fail("Declaração K/k global exige separação; aplicação local exige descritor contíguo");put("K",makeKey(m[1],v[1],v[2],v[3]));return true}
    m=/^[IXSTU](?=\s|:|\(|;)/.exec(tail);
    if(m){const k=m[0];i++;sep();const values=splitList(listText());if(k!=="S"&&k!=="T"&&values.some(v=>/[()[\];:\n]/.test(v)))fail("Descritor fora da sintaxe experimental");put(k,values);return true}
    return false;
  }
  function parseExpr(depth=0){
    if(depth>100||++count>20000)fail("Limite estrutural experimental","CAPACIDADE");
    ws();const origin=i;const mods={};let m; const techniques=[]; const putMod=(k,v)=>{if(Object.hasOwn(mods,k)&&mods[k]!==v)fail("Seletores contraditórios: "+k);mods[k]=v};
    while(true){
      const tail=source.slice(i);
      m=/^ix(\d+)?(?=\s|[([{]|[ixu])/.exec(tail);
      if(m){const v=m[1]===undefined?"implicit":Number(m[1]);putMod("i",v);putMod("x",v);i+=m[0].length;ws();continue}
      m=/^([ix])(\d+|[a-z])?(?=\s|[([{]|[ixu])/.exec(tail);
      if(m){const v=m[2]===undefined?"implicit":/^\d+$/.test(m[2])?Number(m[2]):m[2];putMod(m[1],v);i+=m[0].length;ws();continue}
      m=/^u(\d+)?(?=\s|[([{]|[ixut])/.exec(tail);
      if(m){const v=m[1]===undefined?"implicit":Number(m[1]);if(typeof v==="number"&&!Number.isSafeInteger(v))fail("Limite de capacidade: seletor U","CAPACIDADE");putMod("u",v);i+=m[0].length;ws();continue}
      m=/^t([0-9svtSlpamngrhP]+)(?=[([{])/.exec(tail);
      if(m){techniques.push(...m[1].match(/\d+|[a-zA-Z]/g));i+=m[0].length;break}
      break
    }
    const start=i;
    const local=localKeyPattern.exec(source.slice(i));
    const key=local?makeKey(local[1],local[2],local[3],local[4]):null;
    if(local)i+=local[0].length;
    const prefix=/^([+-]?)(\d*)/.exec(source.slice(i));const sign=prefix[1]==="-"?-1:prefix[1]==="+"?1:null;
    const magnitude=prefix[2]?integer(prefix[2],"Temporizador"):null;
    i+=prefix[0].length;
    let node;
    if(source[i]==="("||source[i]==="["||source[i]==="{"){
      const open=source[i++], close=open==="("?")":open==="["?"]":"}", children=[];
      ws();while(source[i]!==close){if(i>=source.length)fail("Bloco não fechado");children.push(parseExpr(depth+1));ws()}
      i++;if(!children.length)fail("Bloco vazio");
      const o=/^-?\d+/.exec(source.slice(i));let octave=null;if(o){octave=Number(o[0]);i+=o[0].length;if(!Number.isSafeInteger(octave))fail("Limite de capacidade: oitava")}
      node={kind:open==="("?"seq":open==="["?"par":"relation",children,sign,magnitude,octave,mods};
    }else{
      if(!prefix[0]&&(m=/^s(\d+)/.exec(source.slice(i)))){i+=m[0].length;node={kind:"ref",index:integer(m[1],"Referência"),mods}}
      else if(source[i]==="p"){i++;node={kind:"pause",sign,magnitude,mods}}
      else{
        const groups=[];while(i<source.length&&chrom.includes(source[i])){
          const p=/^[cCdDefFgGaAb]+/.exec(source.slice(i))[0];i+=p.length;const o=/^-?\d+/.exec(source.slice(i));let octave=null;if(o){octave=Number(o[0]);i+=o[0].length;if(!Number.isSafeInteger(octave))fail("Limite de capacidade: oitava")}groups.push({tones:p,octave});
        }
        if(!groups.length)fail("Expressão inválida na posição "+(start+1)+": "+source.slice(start,start+30));
        node={kind:"tone",groups,sign,magnitude,mods};
      }
    }
    if(source[i]==="^"){i++;const n=/^\d+/.exec(source.slice(i));if(!n)fail("Repetição inválida");node.repeat=integer(n[0],"Repetição");i+=n[0].length}
    if(key)node.key=key;
    node.techniques=techniques;node.span={start:origin,end:i};if(!delim(source[i]))fail("Fronteira de expressão inválida: "+source.slice(i,i+20));
    return node;
  }
  while(i<source.length){ws();if(i>=source.length)break;if(declaration()){ws();if(source[i]===";")i++;continue}if(source[i]===";"){i++;continue}body.push(parseExpr())}
  if(!body.length)fail("Composição vazia");
  // Parse reusable items with the same expression grammar, retaining their own source text.
  const sItems=globals.get("S")||[], defs=[];
  const original=source, pos=i;
  for(const item of sItems){source=item;i=0;const children=[];ws();while(i<source.length){children.push(parseExpr());ws()}defs.push({kind:"seq",children,mods:{},techniques:[],definition:defs.length+1})}
  source=original;i=pos;

  const visit=(node,fn)=>{fn(node);for(const child of node.children||[])visit(child,fn)};
  const descriptors={i:globals.get("I")||[],x:globals.get("X")||[],u:globals.get("U")||[]}; const official={i:{i:"intensificar",d:"atenuar",m:"enfatizar",c:"cantabile",l:"leveza",s:"sustentar",b:"vigor",f:"ímpeto",e:"espressivo",r:"moderar"},x:{a:"alegre",t:"triste",s:"sereno",d:"doce",m:"majestoso",g:"brincalhão",p:"apaixonado",i:"inquieto",h:"heroico",n:"melancólico",f:"furioso",r:"gracioso",o:"solene",u:"misterioso",l:"lamentoso",x:"sinistro"},t:{s:"staccato",v:"vibrato",t:"tremolo",S:"slide",l:"legato",p:"pizzicato",a:"acento",m:"marcato",n:"tenuto",g:"glissando",r:"trinado",h:"harmônico",P:"portamento"}}; const identity=(k,v)=>{if(v===undefined||v===0)return null;if(v==="implicit"){if(descriptors[k].length!==1)fail("Seleção implícita irresolúvel: "+k);v=1;}const x=typeof v==="number"?descriptors[k][v-1]:official[k]?.[v];if(!x)fail("Seletor inválido: "+k+v);return x}; const techIdentity=v=>{const x=/^\d+$/.test(v)?(globals.get("T")||[])[Number(v)-1]:official.t[v];if(!x)fail("Técnica inexistente: t"+v);return x};
  const checked=new Set(), visiting=new Set();
  function validateRef(n){
    if(n.kind==="ref")checkDef(n.index);
    for(const k of ["i","x","u"])identity(k,n.mods[k]);for(const v of n.techniques||[])if(v!=="0")techIdentity(v);
  }
  function checkDef(n){if(n<1||n>defs.length)fail("Referência s"+n+" inexistente");if(visiting.has(n))fail("Ciclo em S: s"+n);if(checked.has(n))return;visiting.add(n);visit(defs[n-1],validateRef);visiting.delete(n);checked.add(n)}
  defs.forEach((_,j)=>checkDef(j+1));body.forEach(n=>visit(n,validateRef));

  let bpm=globals.has("BPM")?rational(globals.get("BPM")):null,upm=globals.has("UPM")?rational(globals.get("UPM")):null;
  const ratio=globals.get("R");let r=ratio?rational(ratio.value):null;
  if(r){if(bpm&&upm&&cmp(mul(bpm,r),upm)!==0n)fail("BPM, UPM e R inconsistentes");if(bpm&&!upm)upm=mul(bpm,r);if(upm&&!bpm)bpm=div(upm,r)}
  if(!bpm&&!upm)fail("Referência física ausente");
  if(!r&&bpm&&upm)r=div(upm,bpm);
  const defaultSign=ratio?ratio.sign:upm&&!bpm?1:bpm&&!upm?-1:null;
  const events=[], relations=[];let expanded=0;
  const zero=q(0n);
  const key=globals.get("K")??null;
  const measureFor=key=>key&&ratio?.figure&&bpm?fmt(div(mul(q(BigInt(key.numerator),BigInt(key.denominator)),div(q(60n),bpm)),rational(ratio.figure))):null;
  function run(n,at,env,path,depth=0){
    if(depth>120||++expanded>20000)fail("Limite de expansão experimental","CAPACIDADE");
    const local=n.techniques||[];
    if(local.includes("0")&&local.length>1)fail("Combinação t0 não especificada");
    const e={...env,sign:n.sign??env.sign,magnitude:n.magnitude??env.magnitude,octave:n.octave??env.octave,key:n.key??env.key??null,mods:{...env.mods,...n.mods},techniques:local.includes("0")?[]:[...(env.techniques||[]),...local],techSuppressed:local.includes("0")?true:local.length?false:env.techSuppressed??false};
    const hasMods=Object.keys(n.mods).length>0||(n.techniques||[]).length>0, before=events.length;let duration=zero;
    const rep=n.repeat??1;if(rep>20000)fail("Repetição acima do limite experimental","CAPACIDADE");
    for(let j=0;j<rep;j++){
      if(++expanded>20000)fail("Limite de expansão experimental","CAPACIDADE");
      const start=add(at,duration);let d=zero;
      if(n.kind==="ref")d=run(defs[n.index-1],start,e,path,depth+1);
      else if(n.kind==="relation"||n.kind==="seq"){
        const states=[];for(const child of n.children){const origin=add(start,d), first=events.length;const length=run(child,origin,e,path,depth+1);states.push({at:fmt(origin),duration:fmt(length),eventIndices:Array.from({length:events.length-first},(_,k)=>first+k)});d=add(d,length)}
        if(n.kind==="relation")relations.push({kind:"transition",key:e.key,measure:measureFor(e.key),instrument:identity("u",e.mods.u),instrumentSuppressed:e.mods.u===0,at:fmt(start),duration:fmt(d),states,techniques:e.techniques.map(techIdentity),techniqueCodes:e.techniques.slice()});
      }
      else if(n.kind==="par"){for(let k=0;k<n.children.length;k++){const a=run(n.children[k],start,e,path+"."+(k+1),depth+1);if(cmp(a,d)>0n)d=a}}
      else{
        if(!e.magnitude)fail("Temporizador ausente");if(!e.sign)fail("Domínio temporal indeterminado");
        if(e.sign===1){if(!upm)fail("UPM não definida");d=div(q(60n*BigInt(e.magnitude)),upm)}
        else{if(!bpm)fail("BPM não definida");d=div(q(60n),mul(bpm,q(BigInt(e.magnitude))))}
        const pitches=[],tones=[];
        if(n.kind==="tone")for(const group of n.groups){
          const o=group.octave??e.octave;if(o===null||o===undefined)fail("Oitava ausente");
          for(const t of group.tones){tones.push(t+o);const pitch=(o+1)*12+chrom.indexOf(t);pitches.push(Number.isSafeInteger(pitch)?pitch:null)}
        }
        events.push({kind:n.kind,at:start,duration:d,path,pitches,tones,key:e.key,measure:measureFor(e.key),intention:identity("i",e.mods.i),expression:identity("x",e.mods.x),instrument:n.kind==="tone"?identity("u",e.mods.u):null,instrumentSuppressed:e.mods.u===0,techniques:e.techniques.map(techIdentity),techniqueCodes:e.techniques,selectors:e.mods,techSuppressed:e.techSuppressed,sign:e.sign,magnitude:String(e.magnitude)});
      }
      duration=add(duration,d);
    }
    if(hasMods&&!events.slice(before).some(v=>v.kind==="tone"))fail("Modificador sem objeto tonal");
    return duration;
  }
  let total=zero;for(const n of body)total=add(total,run(n,total,{sign:defaultSign,magnitude:null,octave:null,key,mods:{}},"1"));

  const values=events.flatMap(e=>[e.at,e.duration]).concat(total).filter(v=>v.n>0n);
  let l=1n;for(const v of values)l=l/gcd(l,v.d)*v.d;
  let g=0n;for(const v of values){const a=v.n*(l/v.d);g=g===0n?a:gcd(g,a)}
  const mdum=q(g,l), normalizedUpm=div(q(60n),mdum);
  const exact=e=>({...e,at:fmt(e.at),duration:fmt(e.duration),seconds:num(e.at),durationSeconds:num(e.duration),step:fmt(div(e.at,mdum)),length:fmt(div(e.duration,mdum))});
  const figure=ratio?.figure||null;
  const measure=key&&figure&&bpm?div(mul(q(BigInt(key.numerator),BigInt(key.denominator)),div(q(60n),bpm)),rational(figure)):null;
  return {bpm:bpm?fmt(bpm):null,upm:upm?fmt(upm):null,ratio:r?fmt(r):null,domain:defaultSign,figure,key,measure:measure?fmt(measure):null,total:fmt(total),totalSeconds:num(total),mdum:fmt(mdum),normalizedUpm:fmt(normalizedUpm),normalizedRatio:bpm?fmt(div(normalizedUpm,bpm)):null,events:events.map(exact),relations,source:original,ast:JSON.parse(JSON.stringify(body,(_,v)=>typeof v==="bigint"?String(v):v)),definitions:JSON.parse(JSON.stringify(defs,(_,v)=>typeof v==="bigint"?String(v):v)),declarations:Object.fromEntries(globals)};
}

export const parseNotam=parseScripton;

export function expandScripton(source, normalized=false){
 const r=parseScripton(source), g=r.declarations;
 const header=[];
 if(r.bpm)header.push("BPM"+r.bpm);
 if(normalized||r.upm)header.push("UPM"+(normalized?r.normalizedUpm:r.upm));
 const figure=g.R?.figure;let fig="";
 if(figure){const [a,b="1"]=figure.split("/");fig=a==="1"?b:a+"/"+b}
 if(normalized&&r.normalizedRatio)header.push(fig+"R"+r.normalizedRatio);
 else if(!normalized&&g.R)header.push(fig+"R"+(g.R.sign<0?"-":"")+g.R.value);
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
   else {const event=r.events[cursor++];const duration=normalized?"+"+event.length:(e.sign<0?"-":"+")+e.magnitude;v=duration+(n.kind==="pause"?"p":n.groups.map(p=>p.tones+(p.octave??e.octave)).join(""));}
   if(n.key)v=(n.key.mode==="major"?"K":"k")+n.key.numerator+n.key.tonic+n.key.denominator+v;
   if(tech)v=tech+(v.startsWith("(")||v.startsWith("[")||v.startsWith("{")?v:"("+v+")");
   if(mods.length)v=mods.join(" ")+" "+v;
   output.push(v);
  }
  return output.length===1?output[0]:"("+output.join(" ")+")";
 }
 return header.join(";")+";"+r.ast.map(n=>emit(n,{sign:r.domain,magnitude:null,octave:null})).join(" ");
}
export const normalizeScripton=source=>expandScripton(source,true);
