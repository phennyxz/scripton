export function fail(message,code="INVALIDO"){const error=new Error(message);error.code=code;throw error}
  const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){const t=a%b;a=b;b=t}return a||1n};
  const q=(n,d=1n)=>{if(!d)fail("Denominador zero");if(d<0n){n=-n;d=-d}const g=gcd(n,d);return {n:n/g,d:d/g}};
  const add=(a,b)=>q(a.n*b.d+b.n*a.d,a.d*b.d), mul=(a,b)=>q(a.n*b.n,a.d*b.d), div=(a,b)=>q(a.n*b.d,a.d*b.n), cmp=(a,b)=>a.n*b.d-b.n*a.d;
  const fmt=a=>a.d===1n?String(a.n):a.n+"/"+a.d;
  const num=a=>Number(a.n)/Number(a.d);
  const rational=s=>{if(!/^\d+(?:[./]\d+)?$/.test(s))fail("Racional inválido: "+s);if(s.includes("/")){const [n,d]=s.split("/");return q(BigInt(n),BigInt(d))}if(s.includes(".")){const [a,b]=s.split(".");return q(BigInt(a+b),10n**BigInt(b.length))}return q(BigInt(s))};
  const positive=(a,label)=>{if(a.n<=0n)fail(label+" deve ser positivo");return a};
  const integer=(s,label)=>{if(!/^\d+$/.test(s)||BigInt(s)<=0n)fail(label+" inválido");const v=Number(s);if(label==="Temporizador")return BigInt(s);if(!Number.isSafeInteger(v))fail("Limite de capacidade: "+label);return v};

export {gcd,q,add,mul,div,cmp,fmt,num,rational,positive,integer};
