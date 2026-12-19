import {fail,rational,mul,div,cmp} from './rational.js';
export function declarations(globals){
  let bpm=globals.has("BPM")?rational(globals.get("BPM")):null,upm=globals.has("UPM")?rational(globals.get("UPM")):null;
  const ratio=globals.get("R");let r=ratio?rational(ratio.value):null;
  if(r){if(bpm&&upm&&cmp(mul(bpm,r),upm)!==0n)fail("BPM, UPM e R inconsistentes");if(bpm&&!upm)upm=mul(bpm,r);if(upm&&!bpm)bpm=div(upm,r)}
  if(!bpm&&!upm)fail("Referência física ausente","INDETERMINADO");
  if(!r&&bpm&&upm)r=div(upm,bpm);
  const defaultSign=ratio?ratio.sign:upm&&!bpm?1:bpm&&!upm?-1:null;

 return {bpm,upm,ratio,r,defaultSign,key:globals.get("K")??null};
}
