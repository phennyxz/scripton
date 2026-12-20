// Optional interpreter-side adapter; no dependency from Core.
export function createTechniqueRegistry(catalog, capabilities = {}) {
 const entries=new Map(), aliases=new Map(), xml=new Map();
 for(const e of catalog.entries){
  if(entries.has(e.id)||aliases.has(e.id))throw new Error('duplicate technique '+e.id);
  entries.set(e.id,e);
  for(const a of e.aliases){if(entries.has(a)||aliases.has(a))throw new Error('duplicate alias '+a);aliases.set(a,e.id);}
  for(const p of e.musicxml){if(xml.has(p))throw new Error('duplicate mapping '+p);xml.set(p,e.id);}
 }
 const lookup=name=>entries.get(aliases.get(name)??name)??null;
 return Object.freeze({
  version:catalog.version, lookup,
  fromMusicXML:path=>lookup(xml.get(path)),
  describe(name,incidence){
   const e=lookup(name);
   return {name,id:e?.id??name,recognized:!!e,incidenceAdvised:e?e.incidence.includes(incidence):null,executionSupported:!!e&&Object.hasOwn(capabilities,e.id)&&capabilities[e.id]===true};
  }
 });
}
