# Scripton.js — manual de utilização e referência da API

**Versão:** 0.1.0-alpha.4 · **Estado:** implementação experimental, ainda não homologada integralmente. **Ambiente:** JavaScript ESM, Node.js 20+ (CI em Node 22) e navegadores modernos com BigInt e módulos ES.

Este manual descreve a implementação disponível neste repositório. A [especificação Scripton](../../README.md) define a linguagem; o [Scripton Core](../../core/README.md) documenta seus algoritmos independentes de implementação. Scripton.js não é uma terceira especificação, nem um sintetizador, editor, conversor MIDI ou motor de partitura. Em caso de divergência, a especificação prevalece.

## Índice

1. [Instalação e primeiro uso](#1-instalação-e-primeiro-uso)
2. [Escolha da função](#2-escolha-da-função)
3. [API pública](#3-api-pública)
4. [Modelos de dados](#4-modelos-de-dados)
5. [Receitas de utilização](#5-receitas-de-utilização)
6. [API modular e arquitetura](#6-api-modular-e-arquitetura)
7. [Precisão e diagnósticos](#7-precisão-e-diagnósticos)
8. [Testes e limitações](#8-testes-e-limitações)

## 1. Instalação e primeiro uso

### 1.1 Node.js — executar a partir do repositório

Não há dependências de execução externas nem pacote publicado no npm. Para experimentar esta edição, use a branch de implementação:

```sh
git clone --branch main https://github.com/phennyxz/scripton.git
cd scripton
npm test
```

Na raiz clonada, crie `exemplo.mjs`:

```js
import Scripton from './implementations/javascript/src/index.js';

const fonte = 'BPM120;4R-1;4(e f 8(d a))4';
const resultado = Scripton.resolve(fonte);

console.log('Duração exata:', resultado.total, 's');
console.log('UPM normalizada:', resultado.normalizedUpm);
console.table(resultado.events.map(e => ({
  notas: e.tones.join(' '), inicio: e.at, duracao: e.duration
})));
```

```sh
node exemplo.mjs
```

Resultado esperado: duração 3/8 s, UPM normalizada 960; eventos E4, F4, D4 e A4, com inícios 0, 1/8, 1/4 e 5/16 s. Altere apenas `fonte` para resolver outra composição.

### 1.2 Instalação em outro projeto JavaScript

Na raiz de um projeto com package.json, instale diretamente do Git, selecionando a branch experimental (fixe um commit para reproduzir uma edição):

```sh
npm install "git+https://github.com/phennyxz/scripton.git#ba02e2880d75d99c4a9318338c8d0c7b8f007035"
```

Em um arquivo .mjs ou projeto com type: module:

```js
import Scripton, { resolve } from 'scripton.js';

console.log(resolve('BPM90;4R4;4c4').total);
console.log(Scripton.validate('BPM90;4R4;4c4').ok);
```

A importação usa o nome e o exports do package.json da raiz do repositório. O pacote é privado para publicação npm; a instalação Git depende de acesso ao repositório e suporte do npm/Git. Não confundir com eventual pacote homônimo no registro público. Não há distribuição CommonJS nesta edição. A receita de instalação por Git não foi verificada em um projeto externo nesta revisão.

### 1.3 Navegador — editor mínimo copiável

Na raiz clonada, salve o seguinte como `exemplo.html` e sirva a raiz por HTTP local (por exemplo, se Python estiver instalado, `python3 -m http.server 8000`). Abra http://localhost:8000/exemplo.html. Não abra diretamente por file://, pois módulos podem ser bloqueados.

```html
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Teste Scripton.js</title>
<label for="fonte">Composição Scripton</label>
<textarea id="fonte" rows="5" cols="50">BPM120;4R-1;4(e f 8(d a))4</textarea>
<button id="executar">Resolver</button>
<pre id="saida" aria-live="polite"></pre>
<script type="module">
  import Scripton from './implementations/javascript/src/index.js';
  const fonte = document.getElementById('fonte');
  const saida = document.getElementById('saida');
  document.getElementById('executar').addEventListener('click', () => {
    const v = Scripton.validate(fonte.value);
    saida.textContent = JSON.stringify(v.ok ? v.result : v.diagnostics, null, 2);
  });
</script>
</html>
```

O processamento ocorre no navegador; a biblioteca não solicita rede para resolver música. O carregamento dos módulos é realizado pelo navegador a partir do servidor que hospeda os arquivos. Preserve a estrutura de src/ ao copiar a biblioteca. O bundle ESM oficial está em `dist/scripton-core.mjs` com `dist/engine-lock.json`; verifique com `node tools/verify-engine.mjs` na raiz. Não há CDN oficial ou versão UMD. A demonstração HTML não inclui áudio.

## 2. Escolha da função

| Objetivo | Função | Retorno |
|---|---|---|
| Destacar caracteres da escrita | lex(fonte) | Array de tokens primitivos |
| Inspecionar a estrutura antes da resolução | parse(fonte) | Documento interno |
| Verificar se a implementação resolve a fonte | validate(fonte) | Resultado e diagnósticos |
| Obter eventos, tempos, relações e metadados | resolve(fonteOuDocumento) | Objeto musical resolvido |
| Materializar tempo e oitavas herdados | expand(fonte) | String |
| Converter para grade comum ou divisores | normalize(fonte, opções) | Objeto com ok e source ou motivo |
| Reduzir escrita onde suportado | compact(fonte) | String, possivelmente inalterada |
| Confrontar duas escritas | compare(a,b) | Classificação conservadora |

Todos os exemplos das seções seguintes pressupõem a importação `import Scripton from 'scripton.js';` se instalado via Git; se trabalhando dentro do clone, substitua pela importação relativa da seção 1.1. Não é necessário instanciar classes. O objeto Scripton é uma fachada congelada, e todas as oito funções também são exportações nomeadas.

## 3. API pública

### 3.1 lex(source: string) → Token[]

Tokenização primitiva, útil para realce e seleção. Não é validação gramatical. Preserva caixa, espaços e texto; agrupa dígitos consecutivos e espaços consecutivos, mas letras são emitidas individualmente.

```js
const tokens = Scripton.lex('4c4');
console.log(tokens);
// [
//   {kind:'integer', text:'4', start:0, end:1},
//   {kind:'letter', text:'c', start:1, end:2},
//   {kind:'integer', text:'4', start:2, end:3},
//   {kind:'end', text:'', start:3, end:3}
// ]
```

### 3.2 parse(source: string) → ParsedDocument

Reconhece declarações e expressões, conserva atributos explícitos e árvore. Não resolve por si só todas as referências, durações ou heranças. O documento contém Map e BigInt; não use JSON.stringify diretamente nele.

```js
const doc = Scripton.parse('BPM120;4R4;4(c d e)4');
console.log(doc.globals.get('BPM')); // '120'
console.log(doc.body[0].kind);     // 'seq'
console.log(doc.body[0].magnitude); // 4n
const resultado = Scripton.resolve(doc);
console.log(resultado.total); // '3/2'
```

### 3.3 validate(source: string) → ValidationResult

Executa resolução completa desta implementação e intercepta exceções. Não equivale a um certificado de conformidade universal da linguagem. Em sucesso, o resultado já está disponível: evite resolver duas vezes.

```js
const v = Scripton.validate('BPM120;4R4;4c4');
if (v.ok) {
  console.log(v.result.total); // '1/2'
} else {
  console.error(v.diagnostics);
}

const erro = Scripton.validate('BPM120;4R4;0c4');
console.log(erro.ok); // false
console.log(erro.status); // 'INVALIDO'
```

### 3.4 resolve(source: string | ParsedDocument) → ResolvedScore

Executa análise, declarações, referências, herança, modificadores, posições e cálculo de grade. Retorna dados semânticos nominais, não som. Lança exceção quando não resolve.

```js
const r = Scripton.resolve('BPM120;4R4;[4c3 2(e g)4]');
console.log(r.total); // '1/2'
console.log(r.events.map(e => [e.tones, e.at, e.duration]));
// [['c3'], '0', '1/2']
// [['e4'], '0', '1/4']
// [['g4'], '1/4', '1/4']
```

### 3.5 expand(source: string) → string

Explicita magnitude, sinal e oitavas efetivas; serializa a estrutura e cabeçalhos necessários. Pode expandir referências e repetições. Não é formatação de partitura nem garante identidade textual ou de árvore. Nesta edição não há verificação semântica automática de todas as transformações.

```js
const original = 'BPM120;4R-1;ts(4(e f 8(d a))4)';
const explicito = Scripton.expand(original);
console.log(explicito);
// BPM120;UPM120;4R-1;ts((-4e4 -4f4 (-8d4 -8a4)))
console.log(Scripton.resolve(explicito).total); // '3/8'
```

### 3.6 normalize(source: string, options?: {domain?: string}) → NormalizationResult

Domínios aceitos: multiplicative (padrão) e divisive. Multiplicative calcula a maior unidade comum exata dos valores nominais considerados pela implementação; não há opção pública de alinhamento métrico obrigatório. Divisive conserva BPM e exige divisores inteiros. Se a fonte não resolver ou o domínio for desconhecido, pode lançar exceção.

```js
const fonte = 'BPM120;4R-1;4(e f 8(d a))4';
const n = Scripton.normalize(fonte, {domain:'multiplicative'});
if (n.ok) {
  console.log(n.source);
  // BPM120;UPM960;4R8;( +2e4 +2f4 (+1d4 +1a4) )
  // Espaços ilustrativos; a serialização real não os insere junto aos delimitadores.
  console.log(Scripton.resolve(n.source).normalizedUpm); // '960'
}
```

Conversão inversa, com preservação de BPM:

```js
for (const fonte of ['BPM120;4R8;2e4 1d4', 'BPM120;4R4;3c4']) {
  const n = Scripton.normalize(fonte, {domain:'divisive'});
  if (n.ok) console.log(n.source);
  else console.log(n.reason, n.incompatible);
}
// Primeiro: divisores 4 e 8.
// Segundo: divisor 4/3, não inteiro.
```

O segundo caso não torna a composição inválida: somente a transformação para o domínio solicitado é impossível sob a pulsação preservada.

### 3.7 compact(source: string) → string

Busca um candidato local de escrita menor. A edição atual suporta sequências simples de notas individuais com mesma oitava, magnitude e domínio, sem modificadores, relações, referências, repetições ou paralelos; exige separador externo por ponto e vírgula. Pode retornar a entrada inalterada. Não é compressão binária nem minimizador global.

```js
const original = 'BPM120;4R4;4c4 4d4 4e4 4f4';
const compacto = Scripton.compact(original);
console.log(compacto); // 'BPM120;4R4;+4(c d e f)4'
console.log(original.length, compacto.length);
console.log(Scripton.compare(original, compacto).status); // 'equivalent'
```

### 3.8 compare(a: string, b: string) → ComparisonResult

Compara um perfil nominal observável. Retorna equivalent, different ou indeterminate. Não é um provador geral de equivalência de relações, escopos ou realizações acústicas.

```js
const a = 'BPM120;4R-1;4e4 8d4';
const b = 'BPM120;4R8;2e4 1d4';
console.log(Scripton.compare(a,b));
// {status:'equivalent', profile:'nominal-observable', scopeProof:'not universal'}

console.log(Scripton.compare('BPM120;R4;4c4', 'BPM120;R4;1c4^4').status);
// 'different': ocorrências distintas, apesar do mesmo tempo total.
```

### 3.9 Adaptadores históricos

| Exportação nomeada | Correspondência atual |
|---|---|
| parseScripton | resolve |
| parseNotam | resolve |
| expandScripton | expand |
| normalizeScripton | normalize(source).source, somente multiplicativa |

Os nomes são transitórios. Em particular, expandScripton não recebe mais a antiga opção booleana de normalização; utilize normalize. Nenhum adaptador promete compatibilidade com a antiga gramática NOTAM.

## 4. Modelos de dados

As tabelas são descrições da API atual, não uma interface TypeScript publicada. RacionalTexto representa string de inteiro ou fração reduzida, como '120' ou '3/8'. RacionalInterno representa {n: bigint, d: bigint}. Ausência de valor pode ser null ou campo omitido, conforme abaixo.

### 4.1 Token e documento analisado

| Campo | Tipo | Significado |
|---|---|---|
| kind | string | space, integer, letter, symbol ou end |
| text | string | Texto original |
| start / end | number | Intervalo semiaberto em unidades UTF-16, base zero |

| Campo de ParsedDocument | Tipo | Significado |
|---|---|---|
| source | string | Fonte integral |
| tokens | Token[] | Tokens primitivos |
| body | Node[] | Expressões externas na ordem |
| defs | Node[] | Definições S, representadas como sucessões |
| globals | Map | Declarações por chave BPM, UPM, R, K, I, X, T, U, S |

Nós têm kind tone, pause, seq, par, relation ou ref; mods (seletores I/X); techniques (códigos T em strings); sign (+1, -1 ou null quando aplicável); magnitude (BigInt ou null quando aplicável); octave (número ou null nos blocos); groups ({tones:string, octave:number|null}[] nas notas); children (nos blocos); index (referência S de base um); repeat (quando presente); span ({start,end} quando disponível); definition (nos nós sintéticos de S). Nem todo campo existe em todo nó. Intervalos internos de S são relativos ao texto do item, não necessariamente à fonte global; não usá-los diretamente para seleção global.

Exemplo de inspeção:

```js
const doc = Scripton.parse('BPM120;4R4;4(e f)4');
const bloco = doc.body[0];
console.log(bloco.children.map(n => n.groups));
// [ [{tones:'e', octave:null}], [{tones:'f', octave:null}] ]
// A oitava efetiva será obtida por herança em resolve.
```

### 4.2 ResolvedScore

| Campo | Tipo | Significado |
|---|---|---|
| source | string | Fonte autoral intacta |
| bpm, upm | RacionalTexto ou null | Referências disponíveis após resolução |
| ratio | RacionalTexto ou null | Magnitude positiva de R, inclusive quando dedutível |
| domain | 1, -1 ou null | Domínio global, não necessariamente o de cada evento |
| figure | RacionalTexto ou null | Figura de pulsação em semibreves |
| key | objeto ou null | mode major/minor, tonic, numerator, denominator |
| measure | RacionalTexto ou null | Duração nominal do compasso em segundos |
| total | RacionalTexto | Duração nominal total em segundos |
| totalSeconds | number | Aproximação JavaScript de total |
| mdum | RacionalTexto | Unidade comum em segundos |
| normalizedUpm | RacionalTexto | 60/mdum |
| normalizedRatio | RacionalTexto ou null | normalizedUpm/bpm, se BPM disponível |
| events | Event[] | Ocorrências de notas/acordes/pausas em ordem de travessia |
| relations | Relation[] | Domínios relacionais materializados |
| ast, definitions | Node[] serializados | Árvores com BigInt convertido em string |
| declarations | objeto | Declarações originais coletadas e valores canônicos |

declarations.R, quando declarado, possui value (magnitude racional textual), sign e figure. declarations.K contém a mesma estrutura de key. I/X/T/U/S são arrays de strings. As árvores serializadas não são intercambiáveis diretamente com ParsedDocument; para resolver novamente, use source.

### 4.3 Event

| Campo | Tipo | Significado |
|---|---|---|
| kind | tone ou pause | Natureza do evento |
| tones | string[] | Alturas Scripton completas, p.ex. ['c4','e4','g4']; vazio na pausa |
| pitches | (number ou null)[] | Índices cromáticos auxiliares: C4=60; podem sair do intervalo MIDI |
| at, duration | RacionalTexto | Origem e duração nominal em segundos |
| seconds, durationSeconds | number | Aproximações para apresentação |
| step, length | RacionalTexto | Origem e duração em unidades MDUM |
| path | string | Ramo de travessia, p.ex. '1.2'; não é identificador único de evento |
| key | objeto ou null | Contexto K/k efetivo da ocorrência, inclusive pausa |
| measure | RacionalTexto ou null | Comprimento nominal do compasso naquele contexto, em segundos |
| instrument | string ou null | Designação U efetiva, null em pausa ou ausência |
| instrumentSuppressed | boolean | Supressão explícita U no contexto |
| intention, expression | string ou null | Descritores efetivos |
| techniques | string[] | Identidades ou itens autorais de técnica |
| techniqueCodes | string[] | Códigos efetivos em strings |
| selectors | objeto | i/x/u explícitos/herdados, podendo conter zero ou 'implicit' |
| techSuppressed | boolean | Estado de supressão T na ocorrência |
| sign | 1 ou -1 | Domínio temporal efetivo |
| magnitude | string | Magnitude inteira positiva efetiva |

Evento tone pode conter várias alturas simultâneas; não confundir evento com nota individual. pitches usa a convenção (oitava+1)×12+índice cromático como conveniência de implementação, não uma restrição normativa MIDI. null indica que o índice numérico não pôde ser representado com segurança; use tones para identidade simbólica. Eventos de pausa não têm altura.

### 4.4 Relation

| Campo | Tipo | Significado |
|---|---|---|
| kind | transition | Tipo relacional atualmente emitido |
| at, duration | RacionalTexto | Origem e duração nominal |
| key, measure | objeto ou null; RacionalTexto ou null | Contexto métrico/tonal efetivo e comprimento nominal do compasso da relação |
| instrument, instrumentSuppressed | string ou null; boolean | Designação e supressão no objeto relacional |
| states | {at,duration,eventIndices:number[]}[] | Estados em ordem estrutural |
| techniques, techniqueCodes | string[] | Qualificações efetivas da relação |

eventIndices referencia índices de base zero de ResolvedScore.events. No estado atual, states corresponde aos filhos diretos do bloco relacional; a equivalência entre estados agrupados e desagrupados ainda precisa ser aperfeiçoada. Não inferir arestas individuais, correspondência de vozes, curvas ou reataques onde a implementação não os fornece.

### 4.5 Resultados de operações

| Operação | Sucesso | Falha/limitação |
|---|---|---|
| validate | {ok:true,status:'resolved',diagnostics:[],result} | {ok:false,status,diagnostics:[{code,message}]} |
| normalize | {ok:true,source} | {ok:false,reason,incompatible?} para divisiva impossível |
| compare | {status:'equivalent',profile:'nominal-observable',scopeProof:'not universal'} | {status:'different' ou 'indeterminate',reason} |

incompatible contém objetos {index,divisor} com índice de evento de base zero e divisor racional textual. Outros erros de normalize podem lançar exceção. compact devolve string mesmo quando não há melhora; compare retorna indeterminate quando a resolução de uma entrada falha.

## 5. Receitas de utilização

Todos os fragmentos podem ser copiados após a importação da seção 1. Troque as constantes de entrada para adaptar ao seu projeto. Os resultados são expectativas desta edição, não promessas de conformidade universal.

### 5.1 Reutilizar um motivo e mudar seu registro

```js
const motivo = '4(c d e)4';
const fonte = 'BPM120;4R4;S(' + motivo + ');s1 s1';
const r = Scripton.resolve(fonte);
console.log(r.events.map(e => e.tones.join(' ')));
// ['c4','d4','e4','c4','d4','e4']
console.log(r.total); // '3'
```

Altere motivo, número de invocações ou cabeçalho. Uma repetição ^N cria ocorrências, não uma única sustentação.

### 5.2 Quadratura ou piano roll (Caixa/NOTAL)

```js
const r = Scripton.resolve('BPM120;4R4;[4c3 2(e g)4]');
const celulas = r.events.flatMap(e => e.kind === 'pause' ? [] :
  e.tones.map((nota, i) => ({
    nota,
    pitch: e.pitches[i],
    inicio: e.step,
    comprimento: e.length,
    pista: e.path
  }))
);
console.table(celulas);
```

step e length são strings inteiras nesta grade. Converta para Number somente após verificar que são inteiros seguros e que a grade cabe no limite do editor. Não use path como identificador único. Esta projeção não preserva por si só escopos, pausas ou relações; mantenha o ResolvedScore e a fonte ao lado da grade.

### 5.3 Exibição de compasso e leitura temporal (Atril)

```js
const r = Scripton.resolve('BPM120;3/8R-12;K6c8;4(c d e)4');
console.log('BPM:', r.bpm);
console.log('Figura:', r.figure);
console.log('Compasso nominal em segundos:', r.measure); // '1'
console.table(r.events.map(e => ({
  notas: e.tones.join(' '), inicio: e.seconds, duracao: e.durationSeconds
})));
```

Desde alpha.3, consulte `event.key` e `event.measure`, não somente os respectivos campos globais do resultado. `relation.key` e `relation.measure` fornecem o contexto do objeto relacional. Por exemplo, `K4c4;K3c4(4c4) 4d4` sob BPM120 4R4 resolve a primeira nota em 3/4 (compasso de 3/2 s) e a segunda em 4/4 (2 s); ambas duram 1/2 s. A aplicação não deve inferir automaticamente limites de barras a partir desses campos. O aplicativo deve calcular paginação, anacruse, agrupamento, rolagem e sincronização. Scripton.js não implementa essas funções nem obriga que a composição termine no fechamento do compasso.

### 5.4 Técnica, intenção e expressão (Capela/Caixa)

```js
const fonte = 'BPM120;4R4;I(suave);X(alegre);T(legato);i1 x1 t1(4(c d)4)';
const r = Scripton.resolve(fonte);
console.table(r.events.map(e => ({
  nota: e.tones.join(' '),
  intencao: e.intention,
  expressao: e.expression,
  tecnicas: e.techniques.join(', ')
})));
```

Troque as listas e seus índices conforme a composição. Os descritores são dados semânticos; a biblioteca não transforma alegre em ganho, vibrato em frequência específica ou legato em envelope. Esses perfis pertencem ao executor. Não descarte qualificadores desconhecidos. Não atribua texto vocal ou fonética por inferência.

### 5.5 Inspecionar transições sem inventar sua execução

```js
const r = Scripton.resolve('BPM120;4R-1;tS{4e4 4g4} 4a4');
for (const rel of r.relations) {
  console.log(rel.kind, rel.techniques, rel.duration);
  for (const estado of rel.states) {
    console.log(estado.at, estado.eventIndices.map(i => r.events[i].tones));
  }
}
// Uma relação slide de 1/4 s; estados E4 e G4.
// A4 começa em 1/4 s e não pertence à relação.
```

A duração nominal não autoriza interpolação linear, pareamento de acordes ou adição de tempo. Um motor deve declarar suas próprias escolhas de execução.

### 5.6 Exportar resultado resolvido para outra aplicação

```js
const fonte = 'BPM120;4R4;4(c d e)4';
const v = Scripton.validate(fonte);
if (v.ok) {
  const payload = JSON.stringify({
    formato: 'exemplo-local',
    fonte,
    resolvido: v.result
  }, null, 2);
  console.log(payload);
} else {
  console.error(v.diagnostics);
}
```

O formato exemplo-local é uma escolha da aplicação, não um padrão de intercâmbio oficial. Guarde a fonte autoral e a revisão da biblioteca. Não serializar diretamente o retorno de parse sem tratar Map e BigInt. Valores numéricos aproximados não substituem racionais; JSON converte Infinity/NaN em null.

### 5.7 Verificar uma transformação antes de substituir a fonte

```js
const fonte = 'BPM120;4R-1;4(e f 8(d a))4';
const n = Scripton.normalize(fonte);
if (n.ok) {
  const c = Scripton.compare(fonte, n.source);
  console.log(c);
  if (c.status === 'equivalent') {
    console.log('Candidato nominalmente equivalente:', n.source);
  } else {
    console.log('Manter fonte original; requer revisão.');
  }
}
```

Mesmo equivalent certifica somente o perfil nominal observável. Em fluxos críticos, preserve o original e inspecione relações, escopos, metadados e dados que a aplicação precisa conservar.

### 5.8 Adaptar uma pauta de eventos a um executor externo (Batuta/Caixa)

```js
const r = Scripton.resolve('BPM120;4R4;4(ceg)4 2p 4a4');
const agenda = r.events.filter(e => e.kind === 'tone').map(e => ({
  inicio: e.seconds,
  duracaoNominal: e.durationSeconds,
  alturas: e.tones,
  tecnicas: e.techniques
}));
console.table(agenda);
// Entregar agenda ao motor de áudio escolhido pela aplicação.
```

Esta receita cria dados, não reproduz música. Antes de executar, confira limites, precisão, relações e qualificadores. Pausas ficam representadas pelos intervalos nominais, mas devem permanecer no documento completo. Para sincronização rigorosa, use os campos racionais.

### 5.9 Instrumentação opcional (U/u)

```js
const r = Scripton.resolve('BPM120;4R4;U(bumbo,flauta);[u1(4(c d)2) u2(4(e f)5)]');
console.table(r.events.map(e => ({
  altura: e.tones.join(' '),
  instrumento: e.instrument,
  suprimido: e.instrumentSuppressed
})));
```

U/u é opcional: sem seleção, instrument é null; u0 suprime somente a designação textual herdada. Metadados externos continuam possíveis sem alterar a resolução. O executor deve tratar conflitos e capacidade acústica sem redefinir a fonte. A biblioteca não carrega instrumentos ou amostras. Transformações preservam U e seletores u; comparação distingue designações efetivas e supressão. Em acordes a designação é comum às alturas; para instrumentos distintos use ramos paralelos.

## 6. API modular e arquitetura

Cada arquivo numerado corresponde ao algoritmo do Core. A fachada não oculta a possibilidade de uso modular. Os módulos de nível baixo não são contratos portáveis estabilizados e podem lançar exceções diretamente.

| CORE | Arquivo em src/ | Operação e contrato resumido |
|---|---|---|
| 01 | 01-lexer.js | lex(source) → Token[] |
| 02 | 02-parser.js | parse(source) → ParsedDocument |
| 03 | 03-declarations.js | declarations(globals: Map) → {bpm,upm,ratio,r,defaultSign,key} |
| 04 | 04-references.js | references(doc) → {identity,techIdentity}; verifica ciclos e índices |
| 05 | 05-inheritance.js | inherit(node,env) → contexto local; resolveHeights(node,env) → {pitches,tones} |
| 06 | 06-modifiers.js | modifiers(node,env) → contexto de qualificações |
| 07 | 07-time.js | resolveTime(doc,env,refs) → {events,relations,total}, tempos internos racionais |
| 08 | 08-explicit.js | serialize(resolved,mode,divisors) → string |
| 09 | 09-multiplicative.js | grid(rawEvents,total) → {mdum,normalizedUpm,events} |
| 10 | 10-divisive.js | divisors(resolved) → {ok,values? ,reason?,incompatible?} |
| 11 | 11-compact.js | compactCandidate(source,resolved,compareFn) → string |
| 12 | 12-compare.js | compareResolved(a,b) → ComparisonResult |
| Auxiliar | rational.js | Operações exatas q, add, mul, div, cmp, fmt, rational, gcd e auxiliares |
| Fachada | index.js | API pública e orquestração |

index.js exporta nominalmente lex, parse, declarations, references, inherit, resolveHeights, modifiers, resolveTime, grid, divisors e compareResolved, além da API pública e adaptadores. serialize, compactCandidate e auxiliares racionais são acessíveis por caminho relativo no código-fonte, não por subpaths do pacote. Use a fachada para integração normal.

```mermaid
flowchart TD
 A[Fonte] --> B[01 e 02: tokens e árvore]
 B --> C[03: ambiente global]
 B --> D[04: referências]
 C --> E[07: resolução recursiva]
 D --> E
 F[05 e 06: contexto local] --> E
 E --> G[09: grade]
 G --> H[Objeto resolvido]
 H --> I[08: serialização]
 H --> J[10: divisores]
 H --> K[11: adensamento]
 H --> L[12: comparação]
 J --> I
 L --> K
```

### 6.1 Executar etapas separadamente

```js
import {parse, declarations, references, resolveTime, grid} from 'scripton.js';

const doc = parse('BPM120;4R-1;4(e f)4');
const env = declarations(doc.globals);
const refs = references(doc);
const raw = resolveTime(doc, env, refs);
const g = grid(raw.events, raw.total);

console.log(raw.total); // {n:1n,d:4n}
console.log(g.mdum); // {n:1n,d:8n}
console.log(g.events.map(e => e.length)); // ['1','1']
```

env.bpm, env.upm e env.r são RacionalInterno ou null; env.ratio é o objeto de declaração R ou undefined; defaultSign é 1, -1 ou null. refs.identity(família, seletor) resolve I/X/U; refs.techIdentity(código) resolve técnica. Os eventos raw têm at/duration como RacionalInterno, e grid os converte em strings e acrescenta campos aproximados e posições de grade. relations já contém tempos textuais. grid precisa receber valores internos, não eventos já serializados.

### 6.2 Contexto local e aritmética

```js
import {parse, inherit, modifiers, resolveHeights} from 'scripton.js';

const bloco = parse('BPM120;4R4;4(e f)4').body[0];
const inicial = {sign:1,magnitude:null,octave:null,mods:{},techniques:[]};
const contexto = modifiers(bloco, inherit(bloco,inicial));
console.log(resolveHeights(bloco.children[0], contexto)); // {pitches:[64],tones:['e4']}
```

Ao percorrer filhos, preserve o contexto de entrada de cada irmão. Não modifique in-place as estruturas recebidas. Para cálculos próprios a partir de segundos exatos, os auxiliares internos podem ser importados por caminho relativo dentro do clone:

```js
import {rational, add, fmt} from './implementations/javascript/src/rational.js';
console.log(fmt(add(rational('1/8'), rational('1/16')))); // '3/16'
```

Não use esse caminho interno como promessa de API pública estável. Para normalização use as funções públicas.

## 7. Precisão e diagnósticos

A magnitude dos temporizadores e os racionais são calculados com BigInt. D(+n)=60n/UPM e D(-n)=60/(BPM×n). A posição de uma sequência é cumulativa, o paralelo usa a duração máxima, as chaves somam durações nominais e repetição concatena ocorrências. A figura de pulsação e a métrica não alteram esses cálculos.

```js
const r = Scripton.resolve('BPM120;R4;9007199254740993c-1');
console.log(r.total); // '9007199254740993/8'
console.log(r.events[0].tones); // ['c-1']
```

Use at, duration e total como fontes de verdade. seconds, durationSeconds e totalSeconds são aproximações Number, sujeitas a arredondamento e valores não finitos. O cálculo atual da MDUM inclui origens/durações de eventos e total; não exige alinhamento à pulsação.

### 7.1 Tratamento de falhas

```js
for (const fonte of [
  'BPM120;4R4;0c4',
  'BPM120;UPM480;4c4',
  'R4;4c4',
  'BPM120;4R4;s2 S(4c4)'
]) {
  const v = Scripton.validate(fonte);
  console.log(fonte, v.status, v.diagnostics);
}
```

| Código observado | Significado nesta edição |
|---|---|
| INVALIDO | Falha marcada como inválida ou exceção sem código; pode incluir limitações ainda mal classificadas |
| INDETERMINADO | Referência física ausente ou combinação ainda não especificada, nos caminhos explicitamente classificados |
| CAPACIDADE | Limite de fonte, estrutura ou expansão, nos caminhos explicitamente classificados |

A taxonomia ainda não cobre todos os contratos do Core. Não interprete INVALIDO automaticamente como prova de que a especificação proíbe a construção: a falha pode ser do parser ou de classificação. O diagnóstico atual não inclui sempre posição, módulo ou caminho; validate normalmente retorna a primeira exceção. compare transforma falhas em indeterminate. lex, parse, resolve, expand, normalize e compact podem lançar; trate exceções em interfaces.

Limites atuais: fonte até 100.000 unidades UTF-16; profundidade de análise acima de 100 e contagem de nós acima de 20.000 são rejeitadas; resolução aplica profundidade acima de 120, repetição acima de 20.000 e contador interno de expansão acima de 20.000 (não significa 20.000 eventos garantidos). Oitavas, índices S, repetições e dimensões de compasso usam Number com restrições de inteiro seguro em vários caminhos; alguns índices de seletores ainda exigem revisão. São limites da implementação, não da linguagem. Para fontes não confiáveis, execute com limites externos apropriados; em interfaces interativas, considere Web Worker para evitar bloquear a UI. O pacote não fornece isolamento nem timeout.

## 8. Testes e limitações

### 8.1 Executar a suíte existente

```sh
npm test
```

[Testes da edição](tests/core.test.js) cobrem o exemplo manual, expansão e normalização, precisão temporal com magnitude grande, oitava negativa, supressão, listas, transições, composição de paralelo e repetição, figura racional, métrica, API modular, divisiva condicionada, compactação simples, seleção implícita e razão dedutível. [CI inicial](https://github.com/phennyxz/scripton/actions/runs/50421330237) concluiu com sucesso. A aprovação não equivale à homologação integral.

### 8.2 Estado de cobertura e decisões

- O lexer primitivo preserva texto, mas o parser ainda realiza reconhecimento contextual diretamente na fonte; não é um parser inteiramente dirigido por tokens.
- A validação de descritores, parâmetros e fronteiras ainda é parcial; aceitar ou rejeitar uma entrada nesta edição não redefine a gramática.
- A resolução de referências materializa ocorrências e preserva AST, mas a proveniência detalhada por invocação ainda é incompleta.
- A comparação não prova universalmente equivalência estrutural, inclusive agrupamentos relacionais, escopos e ordens de alturas simultâneas. Pode ser sensível a diferenças de ordem textual.
- Explicitação e normalização não chamam automaticamente um verificador completo de equivalência; conserve a fonte. A compactação testa apenas o perfil observável.
- Não há normalização divisiva universal, adensamento universal, alinhamento métrico obrigatório configurável, AST de intercâmbio versionada, declarações TypeScript, distribuição npm pública ou realização acústica.
- O modelo não define afinação, fonética, curvas, dinâmica quantitativa, síntese, exportação MIDI/MusicXML ou renderização de partitura.

### 8.3 Como relatar um problema

Inclua a versão/commit, fonte mínima, função e opções, resultado observado, resultado esperado e regra pertinente da especificação. Distinga falha JavaScript, algoritmo Core, integração ou contradição normativa. Não altere o significado da composição para contornar uma falha de ferramenta.

A suíte alpha.3 passou 29 testes locais, incluindo escopo K/k, preservação em expansão, normalizações e comparação, e U/u. A execução de intenções temporais e alterações objetivas locais de BPM continuam fora do perfil resolvido.

A alpha.4 amplia o adensamento conservador para herança de temporizadores/oitavas e repetições textualmente idênticas dentro de sucessões, inclusive blocos aninhados. Cada candidato precisa ser estritamente menor e passar compare(). Não extrai S automaticamente nem reconstrói vozes arbitrariamente. O conversor MusicXML explícito e seu CLI de verificação e adensamento estão no [manual do conversor](../../converters/musicxml/README.md). O comando npm test na raiz requer também Python 3.10+ e executa 38 testes (31 JS, 7 de interoperabilidade); o pacote local JS permanece sem dependência de Python para execução da biblioteca.

O objetivo deste manual é permitir utilização e experimentação da biblioteca existente. Ele não transforma limitações de implementação em regras do Scripton.
