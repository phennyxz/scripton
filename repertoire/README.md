# Repertório de técnicas — 0.1.0 experimental

Catálogo opcional para consumidores do Scripton. Não é gramática, não modifica o Core e não restringe técnicas particulares em T. Incidências são recomendações, não validação normativa. Os parâmetros são nomes de informações que um perfil pode precisar, não valores padrão. Duração explícita permanece autoridade; não aplicar novamente ornamentos já realizados. Nenhum motor acústico é fornecido aqui.

O adaptador registry.mjs recebe o JSON e um mapa de capacidades declaradas pelo interpretador (id: true). Reconhecimento não implica execução. Mapeamentos MusicXML são caminhos relativos à nota/notations conforme contexto; não são um importador XML completo. grace não implica automaticamente appoggiatura ou acciaccatura; slash sozinho não resolve subtipo. Slur indica relação de fraseado, não prova realização acústica legato. Mordent/inverted-mordent preservam a distinção da fonte, sem deduzir vizinho cromático.

Exemplo JS:
```js
import {createTechniqueRegistry} from './registry.mjs';
const registry = createTechniqueRegistry(catalog, {staccato:true});
registry.describe('ts','note');
```

O catálogo não está integrado aos aplicativos Saltim nem ao conversor nesta revisão. Próximo passo: cada consumidor usar o adaptador ou o JSON e declarar capacidades reais, com testes próprios. Perfis de realização são separados e ainda não homologados.
