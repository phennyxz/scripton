import {fail} from './rational.js';
export function modifiers(n,env){
 const local=n.techniques||[];if(local.includes("0")&&local.length>1)fail("Combinação t0 não especificada","INDETERMINADO");
 return {...env,mods:{...env.mods,...n.mods},techniques:local.includes("0")?[]:[...(env.techniques||[]),...local],techSuppressed:local.includes("0")?true:local.length?false:env.techSuppressed??false};
}
