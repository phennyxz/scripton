# Scripton.js — implementação de referência experimental

Autoridade: [especificação](../../README.md). Procedimentos: [Core](../../core/README.md). JavaScript é um consumidor dos algoritmos, não uma norma. Sem dependências externas; ESM para Node e navegadores modernos.

## API

```js
import Scripton, {resolve, normalize} from './src/index.js';
const source='BPM120;4R-1;ts(4(e f 8(d a))4)';
const result=resolve(source);
const explicit=Scripton.expand(source);
const normalized=normalize(source,{domain:'multiplicative'});
```

Funções puras com estado local; objeto Scripton congelado é fachada opcional. lex retorna tokens, parse retorna árvore e ambiente declarativo (Map e BigInt internos), resolve retorna objeto portável com racionais em strings; validate retorna diagnóstico estruturado; expand retorna texto; normalize retorna objeto com ok/source ou motivo; compact retorna texto; compare retorna classificação conservadora. Funções legadas parseScripton/parseNotam e expandScripton/normalizeScripton são adaptadores temporários. Não há áudio nem partitura.

Arquivos 01–12 correspondem aos módulos do Core, com orquestração em index.js. Léxico primitivo e reconhecimento contextual são separados, mas o parser ainda usa scanner textual contextual herdado do protótipo. Resolução de referências e escopos ainda precisa sabatina completa, inclusive equivalência relacional de agrupamentos, fronteiras, descritores livres, proveniência de referências, parâmetros e supressão cruzada. Comparação é apenas perfil nominal observável, não prova universal de escopos. Compactação é deliberadamente limitada a candidatos simples. As transformações ainda não garantem verificação automática de toda equivalência; não considerar homologadas. Limites de materialização são da implementação.

Executar `npm test` na raiz do repositório. Não publicar como pacote npm ainda.
