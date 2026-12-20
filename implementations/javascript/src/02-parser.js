import {fail,q,fmt,rational,positive,integer} from './rational.js';
import {lex} from './01-lexer.js';
// Contextual scanner retains original characters and offsets; primitive tokens are exposed separately.
export function parse(source){
 const tokens=lex(source);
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

 return {source:original,tokens,body,defs,globals};
}
