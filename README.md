# Scripton — especificação única v0.1-alpha

**Revisão de consolidação: 19/12/2026.** Português brasileiro. Estado: especificação alpha; não é uma norma estável nem uma homologação integral.

Scripton (de **script de tons**, anteriormente NOTAM) é uma linguagem formal de notação musical textual e declarativa, destinada à escrita, leitura, intercâmbio e interpretação humana e computacional da música. Sua existência independe de instrumentos, editores, plataformas e implementações; propriedades matemáticas são definidas onde demonstráveis, sem pressupor que a linguagem inteira constitua uma álgebra formalmente axiomatizada.

**Autoridade documental:** este README na branch `main` de [phennyxz/scripton](https://github.com/phennyxz/scripton) é a fonte única da especificação vigente. As seções de gramática preliminar, casos de conformidade e questões abertas têm seus estados expressamente indicados; nenhuma proposta histórica ou comportamento de motor prevalece sobre as regras consolidadas. NOTAL, mantido em [phennyxz/notam](https://github.com/phennyxz/notam), é laboratório experimental e implementação consumidora, não autoridade normativa.

**Princípio:** a técnica qualifica o objeto; o delimitador define sua estrutura; o executor realiza sua interpretação. A validade estrutural, a fidelidade musical da transcrição, a compatibilidade instrumental e a conformidade de uma implementação são verificações distintas. A realização acústica pode variar sem alterar a estrutura nominal. Não é permitido completar lacunas normativas silenciosamente.

**Proveniência:** consolidação da [especificação de 17/12/2026](https://github.com/phennyxz/notam/blob/73869eabfffc67e12f4520403ff6045069b9162b/docs/especificacao-v0.1.md), da base anterior [7bc54ff](https://github.com/phennyxz/notam/commit/7bc54ff0883535e28d8c29271374ea6c87227961), da revisão de homologação [73869ea](https://github.com/phennyxz/notam/commit/73869eabfffc67e12f4520403ff6045069b9162b) e dos esclarecimentos autorais subsequentes sobre t0, famílias I/X/T e delimitadores. Documentos históricos permanecem consultáveis por commit, não como fontes normativas concorrentes.

## Arquivo de fonte musical STON

A extensão oficial de intercâmbio da fonte textual Scripton é `.ston` (UTF-8 sem BOM). A extensão não altera léxico, semântica, interpretação ou representação temporal. `.scriptn` e `.scripton` (e `.notam` em executores históricos) são aliases legados de entrada; a validade depende da fonte, não da extensão. Novas saídas usam `.ston` e os exemplos versionados passam a usar esse nome, sem alteração dos bytes. Pacotes de projeto `.pston` não são fonte Scripton; o formato de projeto e recursos pertence aos consumidores, fora desta especificação. O parser não conhece projeto, contêiner ou SDP.

## Guia de leitura
1. Núcleo, acordes, blocos, herança e repetição.
2. Dualidade temporal, métrica, cabeçalhos e declarações.
3. Predefinições e seletores de intenção, expressão, técnica e instrumento.
4. Metadados, transições e limites de interpretação.
5. Algoritmo de referência, gramática preliminar, conformidade e pendências.

## 1. Núcleo
A notação é sensível a maiúsculas e minúsculas. O alfabeto cromático, em ordem ascendente, é cCdDefFgGaAb: Dó, Dó sustenido/Ré bemol, Ré, Ré sustenido/Mi bemol, Mi, Fá, Fá sustenido/Sol bemol, Sol, Sol sustenido/Lá bemol, Lá, Lá sustenido/Si bemol, Si. A distinção enarmônica para edição de partituras fica em aberto.
p representa pausa, sem altura.

Um evento contém temporizador frontal em relação à referência do domínio, um ou mais grupos de tons e respectivas oitavas posteriores. 1e4 é Mi na quarta oitava com duração de uma unidade da referência do domínio. 5p é cinco unidades temporais de silêncio no domínio multiplicativo. Não se emprega posicionamento absoluto @ no núcleo sequencial. A posição resulta da composição.
Os temporizadores escritos são inteiros não nulos. O domínio selecionado determina multiplicação da unidade UPM ou divisão da pulsação BPM; as durações nominais resolvidas são positivas. Salvo indicação contrária, os exemplos desta especificação usam explicitamente ou por contexto demonstrativo o domínio multiplicativo; as regras de seleção estão na seção 6.1.

A oitava é um índice inteiro absoluto, incluindo zero e valores negativos, segundo a numeração científica (Dó a Si). O sinal posterior pertence à oitava, não à transposição relativa nem ao domínio temporal: `4c-1`, `4(c d e)-2`, `-4c-1`. Em temperamento igual com Lá4=440 Hz, as oitavas negativas ficam abaixo da referência auditiva convencional de 20 Hz (oitava -1: aproximadamente 8,18–15,43 Hz); a audibilidade não é critério de validade nem fixa afinação normativa. Não há teto normativo de registro. Zero é oitava explícita, não ausência.

A magnitude do temporizador é inteira estritamente positiva, sem teto normativo. Com referências físicas positivas e finitas, a duração resolvida é racional, positiva e finita. Não há duração máxima universal nem menor duração positiva universal; zero e infinito não são durações válidas. Pausas longas não encerram a composição. Limites de precisão, expansão, memória ou reprodução são da implementação e devem ser diagnosticados, sem alteração silenciosa da fonte.

## 2. Acordes
A justaposição tonal é simultaneidade elementar: 1ceg4 é um acorde de uma unidade. Cada oitava encerra o grupo tonal anterior: 1ceg3ce4 é o Dó maior aberto do violão em afinação padrão (C3 E3 G3 C4 E4). A duração frontal vale para todos os grupos. A ordem textual não altera o conjunto de alturas simultâneas; a organização do acorde decorre das alturas efetivas. A multiplicidade de vozes, duplicações e atributos individuais permanecem abertas.

## 3. Blocos e árvores
Entre elementos musicais distintos, espaço em branco (espaço, tabulação ou quebra de linha) é fronteira obrigatória quando não há delimitador explícito. Junto a delimitadores, espaço é dispensável quando a fronteira é inequívoca, sem separar componentes que devem ser contíguos (temporizador, tons, oitava, prefixos e sufixos). A justaposição tonal forma um único evento simultâneo; dígitos após tons são oitava, não temporizador de outro evento. `4(e f)4` é sucessão; `4(ef)4` é acorde; `4(e8d)4` é acorde E8 D4. Não inferir fronteiras ausentes. Parênteses agrupam sucessivamente: (1c4 1e4) dura 2 unidades. Colchetes agrupam em paralelo: [2c3 (1e4 1g4)] dura 2 unidades. Filhos podem ser eventos ou blocos. Acordes elementares não exigem colchetes. Blocos paralelos têm origem temporal comum; sua duração nominal é o máximo das durações dos ramos. O comportamento acústico após o término nominal não integra esse cálculo.

## 4. Herança
Magnitude do temporizador antes e oitava depois do bloco fornecem atributos aos descendentes que não os explicitam. 1(c d e)4 equivale a 1c4 1d4 1e4; 2(ceg)4 equivale a 2ceg4. 1(c d 2e f5)4 equivale a 1c4 1d4 2e4 1f5. O valor explícito prevalece; na herança aninhada, o ancestral mais próximo prevalece. Magnitude e domínio são herdados independentemente, conforme a seção 6.1. Pausas ignoram oitava. Sem atributos suficientes, um evento tonal não pode ser resolvido.

## 5. Repetição
O operador provisório ^N concatena N execuções da expressão precedente. 1ceg4^4 dura 4 unidades e difere de 4ceg4, que é sustentado. (1c4 2e4)^3 dura 9 unidades. N é inteiro positivo na proposta inicial. Repetição não se confunde com duração frontal; * não recebe função normativa.

## 6. Álgebra temporal
D(evento)=duração frontal resolvida; D(pausa)=duração frontal resolvida; D(sequência)=soma dos filhos; D(paralelo)=máximo dos filhos; D(B^N)=N vezes D(B). A conversão física usa a referência correspondente ao domínio efetivo. Afinação, mudanças de andamento e fechamento de compassos ainda exigem regras. Igualdade temporal não implica igualdade musical.

## 6.1 Dualidade temporal

### Referências, razão e domínios

BPM (B) é a frequência das pulsações por minuto, independentemente da métrica; UPM (P) é a frequência das unidades de referência por minuto. São grandezas positivas racionais exatas. Definem-se U+=60/P e U-=60/B, em segundos, quando a frequência correspondente estiver disponível.

R é a razão temporal sinalizada, não nula. Sua magnitude r=|R|=P/B relaciona as referências; seu sinal seleciona o domínio global. P=B×r e B=P/r. R não é um andamento nem uma duração. A magnitude pode ser racional positiva; uma razão inteira indica alinhamento de cada pulsação à grade multiplicativa. Uma grade que não alinhe a pulsação é permitida; o alinhamento métrico é uma etapa adicional quando necessário.

| Declarações | Resolução |
|---|---|
| BPM120 | domínio −, B=120; P e magnitude de R não determinados |
| UPM480 | domínio +, P=480; B e magnitude de R não determinados |
| BPM120 R12 | domínio +, P=1440 |
| BPM120 R-12 | domínio −, P=1440 |
| UPM480 R4 | domínio +, B=120 |
| UPM480 R-4 | domínio −, B=120 |
| BPM120 UPM480 R-4 | domínio −, consistente |
| BPM120 UPM480 | magnitude 4 dedutível; sinal indeterminado |

Se apenas uma frequência é declarada e R é omitido, o domínio global decorre da natureza da frequência (BPM: negativo; UPM: positivo). Isso não implica |R|=1 nem inventa a outra frequência. Se ambas são declaradas sem R, a magnitude é dedutível, mas não o domínio global: todos os eventos devem ter domínio explícito ou herdado de bloco explícito; caso contrário há ambiguidade. R sem frequência não estabelece duração física. Declarações redundantes devem satisfazer a relação exatamente. Um evento que use domínio sem frequência disponível é irresolúvel: declarar a frequência faltante ou R. Não derivar retroativamente a referência autoral a partir da normalização. UTR é o conceito de duração da referência de um domínio; MDUM é a unidade comum da representação normalizada. Não são cabeçalhos normativos nesta revisão. R substitui as propostas temporais anteriores de DIV e T; T atualmente designa exclusivamente a família de técnicas.

Para magnitude inteira n>0, D(+n)=n U+=60n/P; D(-n)=U-/n=60/(Bn). Zero é inválido. O sinal seleciona o espectro de autoria, não o sentido do tempo. D(+n)D(-n)=U+ U-=3600/(PB); a reciprocidade das razões normalizadas por suas respectivas referências é 1. Quando r=1, recupera-se a teoria de referência única. Em geral +1 e -1 não têm a mesma duração; D(+r)=D(-1) quando r é inteiro. A conversão de divisor d em multiplicador m na mesma grade é m=r/d; se não inteiro, refinar a grade. A conversão inversa de um multiplicador para divisor elementar só é possível se r/m for inteiro positivo. Uma nota de razão 3/2 da pulsação pode ser escrita como +3 com P=2B; isso não exige novos fundamentos.

### Escopo temporal e herança

Os sinais + e - são seletores absolutos, não inversores relativos. O escopo explícito mais próximo prevalece; fechar o bloco restaura o domínio exterior. Um sinal em evento vale para ele; um sinal em temporizador de bloco seleciona o domínio do bloco e fornece a magnitude herdável. Magnitude e domínio são resolvidos independentemente: o temporizador local substitui a magnitude herdada; sem sinal local, herda-se o domínio vigente, inclusive quando o temporizador vem de ancestral com sinal. A magnitude é distribuída antes da resolução física. Sinais temporais não afetam oitavas, índices ou repetições; o sinal posterior de oitava tem função própria.

Com BPM120 R1, 4(c -(d e) f)4 tem durações 4U+, U-/4, U-/4, 4U+ (total 8,5 U+). Com qualquer cabeçalho que resolva B, -(4(c d e)4), -4(c d e)4 e (-4c4 -4d4 -4e4) são equivalentes. Predefinições S são estruturas simbólicas: temporizadores sem sinal são resolvidos no domínio da invocação; sinais explícitos internos prevalecem nos seus escopos. Não há inversão relativa automática nem sintaxe *-1.

### Normalização temporal e métrica

Após heranças e resolução racional exata, a duração de uma sequência é a soma, a de um paralelo é o máximo e a repetição por N multiplica a duração por N. Posições são racionais não negativas; eventos têm duração positiva. Para um conjunto finito não vazio de valores temporais positivos a preservar, escreva-os em segundos como frações reduzidas p_i/q_i. Tome L=MMC(q_i), a_i=p_i×L/q_i, G=MDC(a_i). A maior unidade comum exata é MDUM=G/L segundos; a frequência normalizada é P_N=60/MDUM. Zeros não afetam o MDC. Preserve posições, durações, ataques e atributos relevantes; não confunda repetição com sustentação. Uma grade mais fina também é válida.

O BPM pode ser preservado como informação métrica sem exigir alinhamento inteiro. Quando se exige alinhamento da pulsação, inclua 60/B no conjunto de valores antes de determinar a MDUM, ou refine a grade preliminar: se P_N/B=a/b em termos reduzidos, P'_N=b×P_N; para frequências inteiras equivale a MMC(P_N,B). A magnitude de R normalizado é P'_N/B (ou P_N/B quando não se exige alinhamento); o sinal é positivo. Se não existe BPM, não se inventa R. A normalização não altera o andamento nem as durações autorais. A magnitude pode ser deduzida na normalização de uma obra escrita só com BPM, sem retroagir sobre a fonte.

Exemplo:
```text
BPM120
R1

-(4c4 3d4 2e4) +(2f4)
```
Durações 1/8, 1/6, 1/4 e 1 segundo; L=24, G=1; MDUM=1/24 s. P_N=120×12=1440.
```text
BPM120
R12

3c4 4d4 6e4 24f4
```
Total 37/24 s. Uma composição BPM120 com 4c4 4d4 2e4 1f4 equivale a UPM480 R4 com 1c4 1d4 2e4 4f4 (1 s). A fonte autoral permanece preservada. Limites computacionais de representação e crescimento do MMC exigem política explícita; nunca arredondar silenciosamente.

## 6.2 Tonalidade, compasso e figura da pulsação

A declaração compacta K6c8 reúne modo maior (K), numerador 6, tônica c (Dó) e denominador 8. k6c8 indica modo menor. A tônica usa o alfabeto cromático sensível à caixa; K4F4 indica Fá sustenido maior em 4/4. A tonalidade é contexto harmônico, não proibição de cromatismos. K/k não é um evento nem altera alturas ou durações. A forma conjunta está consolidada para declaração global e aplicação local delimitada, conforme a regra abaixo. Formas parciais de escrita permanecem em estudo.

A razão pode receber figura de pulsação como prefixo opcional. A figura é uma fração exata positiva n/d da semibreve, com numerador e denominador inteiros positivos, sem restrição a potências de dois. Quando n=1, admite-se suprimir o numerador e a barra: 4R12 equivale a 1/4R12. A forma 3/8R-12 indica pulsação de semínima pontuada e razão negativa de magnitude 12. 12R4 indica 1/12 da semibreve; 7/32R4 indica colcheia duplamente pontuada. Frações equivalentes têm o mesmo valor; na normalização, reduzir a fração e omitir numerador e barra se o numerador reduzido for 1. Zero, denominador zero, sinais e notação decimal ou pontuada no prefixo da figura não são admitidos. O ponto de aumento deixa de ser sintaxe do Scripton; pontos decimais em valores de frequência e razão permanecem independentes. O prefixo não altera |R|=UPM/BPM, a seleção de domínio ou a resolução dos temporizadores. R sem prefixo continua válido e não determina por si uma figura musical.

Para compasso N/d e figura de pulsação de valor v em semibreves, o número de pulsações por compasso é h=(N/d)/v. Sua duração nominal é h×60/BPM segundos; quando UPM e BPM coexistem, o comprimento na grade multiplicativa é h×|R|. Esses valores podem ser racionais; alinhamento inteiro e fechamento de ciclos são validações distintas. A indicação de figura não determina sozinha acentuação nem agrupamentos irregulares. Sem figura explícita, a duração do compasso não é obrigatoriamente inferida; convenções métricas implícitas ainda precisam de formalização.

Exemplo: BPM48 3/8R3 K6c8 determina pulsação de semínima pontuada (3/8), duas pulsações por compasso, UPM=144, unidade=5/12 s, seis unidades por compasso e 2,5 s por compasso. BPM120 4R12 K6c8 determina pulsação de semínima, três pulsações por compasso, 36 unidades e 1,5 s por compasso; isso não equivale ao agrupamento composto usual do 6/8. Preservar a figura de pulsação e K/k ao normalizar, quando declarados, alterando apenas a razão e os temporizadores necessários. Clave permanece em metadados; U/u designa instrumento opcionalmente.

### Escopo métrico e tonal local no Code

Decisão autoral de 19/12/2026: K/k não se restringe ao cabeçalho. O mesmo descritor completo pode qualificar localmente uma estrutura musical delimitada, sem alterar o regime temporal nem substituir a declaração global. O perfil inicial de escrita é `K3c4(...)`, `k3a4[...]` ou `K4g4{...}`: o descritor completo é contíguo ao delimitador de abertura do objeto. A declaração global isolada, separada do próximo objeto por espaço ou terminador externo, continua independente de posição. Não reinterpretar declarações globais conflitantes como alterações locais. O delimitador conserva sua estrutura (sucessão, simultaneidade ou transição).

O contexto efetivo é o do ancestral aplicável mais próximo; a aplicação local abrange todo o objeto e seus descendentes, inclusive pausas e referências S, até que outro contexto local o substitua. Ao encerrar o objeto, restaura-se imediatamente o contexto superior, inclusive se ele for indeterminado. Não há vazamento entre irmãos, ramos ou iterações. Uma aplicação explícita local pode fornecer o contexto ainda que não exista K/k global. Para aplicar uma nova configuração a todo o restante da trilha, delimitar o trecho correspondente; não há mudança persistente implícita pela posição textual.

```text
BPM120 4R4 K4c4;
4(c d e f)4
K3c4(4(g a b)4)
4(c d e f)4
```

Os contextos são Dó maior em 4/4, 3/4 e novamente 4/4. Cada nota conserva 4 unidades = 1/2 s; a duração nominal total é 11/2 s. O comprimento nominal de um compasso é respectivamente 2 s, 3/2 s e 2 s. Trocar somente a métrica, a tônica ou o modo é possível repetindo os componentes que devem permanecer iguais; abreviações parciais independentes não recebem sintaxe normativa nesta revisão.

K/k não transpõe notas explícitas, não aplica acidentes automaticamente, não muda BPM, UPM, R, figura da pulsação, domínio ou temporizador. A mudança métrica altera o contexto de organização dos compassos, não a duração nominal dos eventos. O comprimento de compasso é calculado pelo contexto efetivo e pela figura de pulsação, quando disponível. Fechamento de compassos, anacruses, agrupamento, acentuação, mudanças no interior de uma barra e projeção simultânea de métricas distintas em partitura ainda exigem regras específicas. Não acrescentar pausas, truncar notas ou arredondar posições para fechar compassos. O contexto e seu escopo devem ser preservados na expansão, normalização e interoperabilidade, inclusive quando os eventos de altura e tempo forem idênticos.

## 6.3 Cabeçalho compacto e flexibilidade lexical

Identificadores com complemento de estrutura conhecida admitem justaposição: BPM48, UPM480, R3, 3/8R3, K6c8. Dois-pontos são introdutores auxiliares opcionais entre o identificador e seu complemento; ponto e vírgula é terminador explícito opcional quando a estrutura já determina o fim da declaração. Assim BPM120, BPM:120, BPM120; e BPM:120; são equivalentes. A presença de espaço em branco nas fronteiras entre elementos é significativa; a quantidade e a escolha entre espaço, tabulação e quebra de linha são indiferentes onde cumprem a mesma função. Junto a delimitadores inequívocos, o espaço é dispensável. A capitalização é significativa. As declarações globais podem ocorrer em qualquer posição externa inequívoca do documento; cabeçalho é um conjunto lógico, não uma posição obrigatória. Não confundir a barra da figura de pulsação, a barra de razão ou o ponto decimal com separadores auxiliares.

I, X, T, U e S usam universalmente listas não vazias delimitadas por parênteses, com vírgulas entre itens no nível da lista. Dois-pontos após o identificador são auxiliares opcionais; não substituem os parênteses. Cada item pode ser composto: em S, uma sequência de expressões separadas por espaços pode constituir um item; vírgulas internas a agrupamentos não separam itens externos. Ponto e vírgula equivale à quebra de linha como separador de estruturas completas no nível externo. Dentro de listas e blocos, a quebra de linha é formatação ou separação de elementos, não encerramento da estrutura. A indentação não define escopo. Formas abertas históricas sem parênteses não integram esta revisão.

Exemplos equivalentes:
```text
BPM120 4R4 K4c4 I(suave,intenso) X(alegre,sereno) S(4(c d e)4,2(g f e)4) i1 x2 (s1 s2)
```
```text
BPM120;4R4;K4c4;I(suave,intenso);X(alegre,sereno);S(4(c d e)4,2(g f e)4);i1 x2 (s1 s2)
```
```text
BPM120
4R4
K4c4
I:(suave, intenso)
X:(alegre, sereno)
S:(4(c d e)4, 2(g f e)4)
i1 x2 (s1 s2)
```
A forma parentetizada é obrigatória para as cinco famílias; a apresentação compacta ou expandida é livre.

Um parser especializado pode normalizar ':' para separação por espaço e ';' para um marcador de fim de declaração, representável por quebra de linha. A transformação deve ser contextual: reconhecer primeiro o identificador, os níveis de agrupamento e a posição do delimitador, preservando as fronteiras obrigatórias e os agrupamentos antes de reduzir espaços. Não substituir caracteres dentro de futuros textos literais ou de outros contextos em que tenham significado próprio. Dois-pontos não autorizam separar componentes arbitrários de um evento. A pontuação auxiliar não introduz operações algébricas. A normalização lexical/sintática preserva a estrutura; a normalização temporal opera depois da resolução semântica. A gramática de textos livres e escapes permanece aberta.

## 6.4 Independência posicional declarativa

A posição de uma declaração global não interfere na resolução da expressão musical, desde que suas dependências sejam determináveis, consistentes e acíclicas. BPM, UPM, R (incluindo figura de pulsação), K/k, I, X, S, T e U são declarações globais desta revisão: podem aparecer antes, depois ou entre expressões completas no nível externo do documento. O termo cabeçalho designa o conjunto lógico dessas declarações, não uma região textual obrigatória. Não se admitem declarações globais dentro de blocos musicais ou listas declarativas, nem entre um modificador e seu objeto ou dentro de uma unidade lexical. A aplicação local delimitada de K/k (§6.2) é um modificador, não uma declaração global. Alterações objetivas locais de BPM, UPM, R ou figura de pulsação permanecem em aberto.

O analisador reconhece as declarações e expressões preservando os limites sintáticos, coleta as declarações globais do documento inteiro e mantém a ordem relativa das expressões musicais. Depois valida a consistência das declarações, resolve índices e dependências, aplica heranças e domínios e calcula a composição. Não se exige execução durante a leitura. Referências i, x, t, u e s podem anteceder as respectivas definições; referências internas a S podem apontar para itens posteriores ou anteriores, desde que não haja ciclos diretos ou indiretos nem índices inexistentes. A ordem dos itens dentro de cada lista permanece significativa: índices iniciam em 1. A posição e o escopo de aplicação de i/x/t/u e K/k local, a ordem sequencial dos eventos e a hierarquia dos blocos continuam significativos. Declarações não possuem duração e não interrompem a sequência musical.

Declarações globais redundantes devem ser consistentes, nunca prevalecer por serem as últimas. Como regra conservadora desta revisão, declarações repetidas da mesma família só são aceitas quando semanticamente idênticas (inclusive ordem dos itens nas listas); não concatenar listas nem redefinir índices implicitamente. BPM, UPM e R devem satisfazer sua relação matemática quando coexistentes. Conflitos são erros, não mudanças locais de andamento ou tonalidade.

Exemplos equivalentes:
```text
BPM120 4R4 K4c4 I(suave,intenso) X(alegre,sereno) S(4(c d e)4,2(g f e)4) i1 x2 (s1 s2)
```
```text
i1 x2 (s1 s2) S(4(c d e)4,2(g f e)4) X(alegre,sereno) I(suave,intenso) K4c4 4R4 BPM120
```
A ordenação declarativa é livre; a ordenação composicional é significativa. A normalização sintática pode reunir declarações globais no início sem alterar a semântica; preservar cada K/k local junto de seu objeto. A fonte autoral permanece preservada.

## 7. Predefinições
Identificadores de declaração são distintos do alfabeto tonal por contexto. As listas I, X, T, U e S seguem as formas equivalentes da seção 6.3.
```text
BPM120
R4
I(ataque,intenso)
X(alegre,eufórico)
S(4(gfa)4,4(ae)4)

i2 x1 (4e4 s1 s2 8f4 8g4)
```
I/i define/invoca intenção; X/x define/invoca expressão; S/s define/invoca expressões musicais reutilizáveis. Índices iniciam em 1. As referências temporais devem determinar inequivocamente a base conforme a seção 6.1. i2 e x1 são modificadores de estruturas musicais tonais, sem duração própria; s1 insere expressão com duração resolvida no contexto da invocação. O exemplo dura 28 unidades. Intenções e expressões exigem objeto tonal de aplicação, diretamente ou por bloco/referência. Um bloco constituído apenas por modificadores é inválido. A vinculação ao objeto tonal, a herança por família e a restauração de contexto seguem as regras de seletores de intenção e expressão abaixo; outras formas de persistência permanecem em estudo.
S pode representar acordes, sequências, paralelismo e repetições; suas magnitudes não sinalizadas são interpretadas no domínio da invocação, preservando sinais internos explícitos; s1^2 repete a expressão referenciada. Referências internas a S podem apontar a itens anteriores ou posteriores; ciclos diretos ou indiretos e índices inexistentes são rejeitados. Não há execução arbitrária de código.

## 8. Modificadores
A extensão t/T e a estrutura de transição possuem decisões autorais registradas na seção final desta especificação; o catálogo e a execução permanecem em consolidação.
Não há catálogo normativo completo de efeitos; o perfil inicial t/T aprovado é definido na seção de transições. r e v foram exemplos experimentais, não palavras reservadas. M/m é uma proposta de família indexada para efeitos parametrizados com identificadores semânticos padronizados, ainda não aprovada. Escopo, ordenação, caudas acústicas e parâmetros permanecem abertos. Preservar letras disponíveis e preferir famílias extensíveis a alocações individuais.

## 9. Conformidade
O núcleo estrutural deve ter interpretação inequívoca, duração verificável e referências resolvíveis. Intenção e expressão não garantem síntese idêntica em motores diferentes. Implementadores devem declarar capacidades e não silenciar incompatibilidades. Os casos publicados são especificações de teste, não testes já executados.

## Seletores de intenção e expressão: aglutinação, índice implícito e supressão

I e X são listas independentes, com itens indexados a partir de 1. Os seletores i e x não possuem duração e vinculam-se ao objeto tonal subsequente (evento, bloco ou referência tonal). As formas aglutinadas são abreviações dos seletores existentes, não novos operadores:

| Forma | Expansão |
|---|---|
| `ix1` | `i1 x1` |
| `ix2` | `i2 x2` |
| `i1x2` | `i1 x2` |
| `x2i1` | `x2 i1` |
| `i0` | Ausência explícita de intenção |
| `x0` | Ausência explícita de expressão |
| `ix0` | `i0 x0` |
| `i0x2` | Supressão de intenção e aplicação da expressão 2 |

A forma ixN distribui o mesmo índice N independentemente às duas famílias; não cria uma lista de pares nem exige listas de igual comprimento. Cada índice positivo deve existir na lista correspondente. A aglutinação de seletores distintos preserva a semântica da forma separada. Para evitar ambiguidade, seletores contraditórios da mesma família no mesmo prefixo são rejeitados; redundâncias semanticamente idênticas são admitidas.

i ou x sem índice equivale ao índice 1 somente quando a lista correspondente possui exatamente um item. ix sem índice equivale a i1 x1 somente quando ambas possuem exatamente um item. Lista ausente ou com múltiplos itens torna a seleção implícita irresolúvel. A resolução ocorre após a coleta de todas as declarações globais, inclusive quando as listas aparecem após o uso.

O índice zero é reservado como seletor explícito de ausência, não como item de I/X. i0 e x0 interrompem somente a herança de sua própria família, inclusive se a lista correspondente estiver ausente; ix0 interrompe ambas. A ausência de seletor mantém o contexto herdado; um seletor zero constitui uma decisão explícita e distinta. O escopo explícito mais próximo prevalece por família. Uma seleção positiva interna pode restabelecer o atributo em um escopo suprimido; ao sair do objeto, o contexto exterior é restaurado. A supressão (negativa de aplicação) não inverte o significado do descritor, não exige interpretação acústica neutra e não altera altura, duração, domínio temporal ou outros atributos. Não se atribui função normativa a ! nem a índices negativos. O zero continua inválido como temporizador, índice S ou quantidade de repetição.

Exemplo:

```text
BPM120 4R4
I(suave,intenso)
X(alegre,sereno)

ix1 (4c4 i0 4d4 x0 4e4 ix0 4f4 4g4)
```

| Evento | Intenção | Expressão |
|---|---|---|
| C4 | suave | alegre |
| D4 | ausente | alegre |
| E4 | suave | ausente |
| F4 | ausente | ausente |
| G4 | suave | alegre |

As regras valem para estruturas S no contexto de invocação, blocos sequenciais e paralelos, sem vazamento entre irmãos. Modificadores, inclusive seletores zero, exigem objeto tonal; não são eventos independentes. A normalização sintática pode expandir aglutinações e índices implícitos, mas deve preservar supressões explícitas e a fonte autoral. A interpretação acústica e as futuras formas de persistência além do objeto continuam abertas.

### Restauração imediata do contexto superior

Ao encerrar um objeto ou bloco interno, restaura-se imediatamente o contexto efetivo de seu bloco superior imediato, separadamente para i e x. Não se retorna necessariamente ao contexto global, nem ao último índice aplicado a um evento interno. Cada entrada de escopo preserva o contexto exterior e cada saída o restaura; não há propagação residual entre irmãos. Se um bloco superior possui supressão explícita, a saída de um bloco interno que reativou um atributo restaura essa supressão. Esta regra vale em qualquer profundidade, para sequências, paralelismo e invocações S.

Exemplo: `I(suave,intenso) X(sereno,alegre) ix1 (4c4 ix2 (4d4 ix0 (4e4 4f4) 4g4) 4a4)`, com referência temporal válida. Os pares de índices efetivos são (1,1), (2,2), (0,0), (0,0), (2,2), (1,1). Zero representa ausência explícita, não um item da lista.

## Independência dos metadados instrumentais e de apresentação

O Scripton representa a composição musical independentemente do instrumento e da forma de apresentação. Instrumento, clave, afinação instrumental (disposição das cordas), corda, casa, digitação, autoria e título podem ser registrados como metadados opcionais, associados ao documento, a estruturas ou a eventos. Não constituem dependências para a validade ou resolução algébrica da expressão musical. O formato desses metadados permanece em estudo; U/u é designação opcional na fonte e não substitui nem exige metadados.

Se N é a composição, M são seus metadados e R_res é a função de resolução musical, então R_res(N,M) = R_res(N). A adição, alteração ou remoção de M preserva alturas, ataques, durações nominais, relações estruturais e atributos interpretativos resolvidos. Metadados podem orientar a apresentação, a seleção de recursos instrumentais ou a realização acústica, sem redefinir a composição. A igualdade não exige identidade de timbre ou forma de onda. A clave não transpõe as alturas explícitas do Scripton; a afinação instrumental não redefine a referência acústica das alturas.

Por exemplo, em violão de afinação padrão, Mi4 pode ser tocado na primeira corda solta, segunda corda na casa 5 ou terceira corda na casa 9. A expressão 4e4 permanece a mesma. O músico ou adaptador de tablatura escolhe a digitação adequada; uma indicação opcional de corda/casa não substitui a altura escrita. Incompatibilidades instrumentais devem ser sinalizadas pelo adaptador, sem alterar silenciosamente a música.

Metadados devem ser preservados quando possível no intercâmbio; perdas ou incompatibilidades devem ser explicitadas. A ausência de metadados não invalida a composição. A distinção entre composição, interpretação (incluindo I/X) e apresentação instrumental permanece fundamental. O Scripton não depende de editor, sintetizador ou plataforma.

## Designação instrumental opcional — U/u

Extensão aditiva aprovada pelo autor em 19/12/2026. A designação instrumental na fonte é facultativa. Uma composição para flauta pode identificar o instrumento exclusivamente em metadados, exclusivamente por U/u, em ambos ou em nenhum. Não se exige instrumento padrão nem metadados para validade ou resolução.

U segue a sintaxe global das listas I/X: lista não vazia parentetizada, vírgulas externas, dois-pontos opcionais, posição independente, duplicatas consistentes. Seus itens são identificadores textuais autorais de instrumentos ou fontes sonoras, não comandos de execução; não há catálogo oficial U. uN seleciona o item positivo N; u sem índice exige lista unitária; u0 suprime apenas a designação textual herdada, inclusive sem U. U sem seletor não designa automaticamente eventos. Referências antecipadas são aceitas; índices inexistentes, negativos, seleção implícita ambígua e seletores locais contraditórios são inválidos. Repetição do mesmo seletor é redundante.

u vincula-se ao objeto tonal subsequente, evento, bloco ou referência S, independentemente de I/X/T. Herança por escopo, substituição pela seleção mais próxima e restauração imediata do superior seguem I/X. u0 não impede metadados nem exige silêncio. Não integra a abreviação ix. Objeto exclusivamente de pausas não aceita aplicação u explícita; pausas internas não acionam instrumento. Um acorde recebe uma mesma designação em todas as alturas; para designações distintas, usar ramos paralelos ou eventos distintos. Preservar designação do objeto relacional e dos estados sem presumir pareamento ou realização.

Tom e oitava permanecem referências de altura, inclusive para percussão de altura perceptiva indeterminada; não são endereços de samples ou MIDI. Alturas distintas para o mesmo instrumento podem ser realizadas por instrumentos físicos diferentes, afinação ajustável, síntese ou amostras. Incompatibilidade acústica é questão do executor. Metadados podem orientar instrumentação, timbre, afinação, digitação e recursos externos; não há prioridade universal entre designação textual e metadados. Preservar ambos e explicitar conflitos sem alterar a fonte silenciosamente.

Explicitação, normalização, adensamento e comparação devem conservar designação, escopo e distinção entre ausência e supressão, sem alterar alturas ou tempo.

```text
BPM120;4R4;
U(bumbo,caixa,chimbal);
[
  u1(4(c p d p)2)
  u2(4(p e p e)3)
  u3(2(g g g g g g g g)4)
]
```

Casos de conformidade (prefixo BPM120;4R4;): a e b, quando usados como itens U, são metavariáveis para identificadores de instrumentos válidos.

| Entrada | Expectativa |
|---|---|
| 4c4 | válida, sem designação |
| U(flauta);4c4 | lista sem seleção |
| u(4c4) U(flauta) | flauta |
| U(bumbo,caixa);u1(4c4 u0(4d4 u2(4e4)) 4f4) | bumbo, supressão, caixa, bumbo |
| U(a,b);[u1(4c4) u2(4e4)] | designações simultâneas |
| U(a);u1(4ceg4) | uma designação no acorde |
| U(a);S(4c4);u1 s1 | herança em referência |
| U(a,b);u(4c4) | inválido |
| U(a);u2(4c4) | inválido |
| u0(4c4) | válido sem U |
| U(a);u1(4p) | inválido |
| U(a,b);u1 u2 (4c4) | inválido |

## Estrutura de transição e técnicas — extensão em consolidação

Decisão autoral de 17/12/2026: a álgebra distingue sucessão `()`, simultaneidade `[]` e transição `{}`. O operador `^N` permanece repetição. Chaves representam domínio relacional ordenado entre estados musicais, não um alias de sequência. A técnica associada determina a propriedade afetada; a estrutura não se restringe a altura ou slide.

São formas aprovadas para a extensão:
```text
BPM120 R4
tS{4e4 4g4 4a4}
```
```text
BPM120 R4
tS{4(e g a)4}
```
Ambas resolvem Mi4, Sol4, Lá4 com duração nominal individual de 1/2 s e relações dirigidas E4→G4 e G4→A4. A herança de duração, domínio e oitava segue as regras existentes; o agrupamento sequencial interno fornece os estados na ordem resolvida. Preservar a fonte, a hierarquia e a proveniência; equivalência relacional não implica identidade da árvore.

A duração nominal dos três estados é 3/2 s. Por decisão autoral de 18/12/2026, D({A1 ... An}) = soma de D(Ai), com os estados posicionados nominalmente em ordem cumulativa. A transição não acrescenta duração à composição e sua realização deve caber na janela nominal disponível da nota de origem, sem atrasar os estados seguintes. A regra vale também para chaves desacompanhadas de técnica e estados compostos, respeitando recursivamente a natureza de cada delimitador. Ataques efetivos, curvas, sustentação final e pareamento de vozes não são deduzidos dessa aritmética. Não interpretar chaves como sequência comum nem assumir interpolação linear. Não inferir pareamentos de vozes ou alturas de acordes. A normalização deve preservar relações e escopos, não apenas eventos achatados.

O perfil inicial aprovado utiliza ts (staccato), tv (vibrato), tt (tremolo), tS (slide) e tN (referência ao item N de T). Aplicações individuais, contínuas e relacionais são semanticamente distintas; composições simultâneas e aninhadas, inclusive tSv{4e4 4g4 4a4}, são admitidas estruturalmente segundo a natureza dos alvos; compatibilidade e realização podem permanecer não resolvidas. Aglutinação de índices e letras segue a regra lexical registrada abaixo; extensões de parâmetros, catálogo e compatibilidade ainda exigem formalização. A forma tS(...) da proposta anterior deve ser revista em relação a tS{...}; não se estabelece equivalência automática.

I/i e X/x permanecem descritores autorais independentes. Técnicas pertencem à própria notação musical (Code); a organização visual é responsabilidade das aplicações. Metadados instrumentais permanecem externos e opcionais; U/u permite designação na fonte. Capacidade acústica não determina validade estrutural; preservar informação e diagnosticar incompatibilidades.

Estado: decisão estrutural e perfil inicial t/T aprovados; semântica temporal geral e casos não especificados permanecem em consolidação. O suporte de cada implementação deve ser declarado separadamente. A base v0.1 existente continua válida. 

### Seletores e declarações de técnicas: perfil inicial aprovado

`t` introduz uma aplicação técnica; os índices alfabéticos selecionam as técnicas do catálogo oficial abaixo (incluindo s, v, t e S). A caixa é significativa. `tN` referencia o item positivo N de T. O seletor pode aglutinar letras e índices: uma sequência contígua máxima de dígitos forma um único índice positivo e cada letra é uma técnica. Assim `tsv` = [s,v], `t1v` = [1,v], `tv1` = [v,1], `t12v` = [12,v], `t1s2` = [1,s,2]. O delimitador musical encerra o seletor. A ordem textual e o aninhamento são preservados; aglutinação significa qualificações simultâneas, sem precedência acústica universal. Os escopos de I/X permanecem independentes. Por esclarecimento autoral posterior, `t0` suprime todas as técnicas herdadas (convencionadas ou indexadas) no objeto delimitado, mesmo sem declaração T; uma aplicação interna explícita pode restabelecer influência, com restauração do contexto superior ao sair, como nas famílias I/X. Zero não referencia item de T. Supressão seletiva de uma técnica entre várias, combinação de t0 com qualificações positivas no mesmo prefixo e índice implícito de t permanecem em estudo; índices negativos não são adotados.

`T(staccato,vibrato)` declara itens referenciáveis por `t1`, `t2`; a declaração é global, independente de posição, e referências antecipadas resolvíveis são aceitas. Declarações conflitantes não redefinem silenciosamente os índices. O perfil inclui a forma `T(vibrato(rate=5Hz,depth=20ct))`. A técnica de uma referência é preservada mesmo quando o executor não a suporta; capacidade de instrumento e motor é distinta de validade da fonte. Técnica e nome de um descritor X são independentes.

Em `tS{4e4 4g4 4a4}` e `tS{4(e g a)4}`, o domínio de transição produz as relações E4→G4→A4, preservando a diferença de árvore e de fonte. Com BPM120 R4 cada estado possui referência nominal de 1/2 s e a duração nominal é 3/2 s; essa soma não determina duração acústica, reataques ou curva. A reprodução experimental pode escolher uma realização desde que a identifique como escolha do motor e preserve a representação. A duração nominal segue as regras gerais; a realização relacional de pausas, acordes e paralelos não implica pareamento automático.


### Vocabulários oficiais e autorais das famílias I/X/T

Cada família de modificadores possui dois espaços de referência independentes: índices alfabéticos convencionados pela especificação do Scripton e índices numéricos positivos definidos pelo autor na lista I, X ou T do documento musical. O prefixo minúsculo identifica a família; a caixa do índice alfabético é significativa. O índice numérico zero mantém a função de supressão da família e não referencia um item.

Os catálogos abaixo foram aprovados pelo autor em 18/12/2026. São vocabulários iniciais, não exaustivos. A seleção é qualitativa, não levantamento estatístico de frequência. Códigos oficiais não exigem declaração autoral; índices positivos referenciam exclusivamente a lista autoral correspondente. Ambos respeitam as mesmas regras de objeto, escopo e supressão da família. A lista S permanece numérica.

#### I — Intenções

| Código | Intenção | Referência / identificação |
|---|---|---|
| `ii` | Intensificar | Intensificando |
| `id` | Atenuar | Diminuendo |
| `im` | Enfatizar | Marcato |
| `ic` | Cantar, frasear melodicamente | Cantabile |
| `il` | Conduzir com leveza | Leggiero |
| `is` | Sustentar | Sostenuto |
| `ib` | Imprimir vigor | Con brio |
| `if` | Imprimir ímpeto | Con fuoco |
| `ie` | Valorizar a expressão | Espressivo |
| `ir` | Conter, moderar | Ritenuto |

As referências italianas são aproximações interpretativas, não equivalências automáticas de instruções tradicionais de dinâmica, articulação ou andamento. Nenhum seletor I altera por si só duração nominal, BPM, altura ou intensidade quantitativa.

### Intenções de condução temporal

Decisão autoral de 19/12/2026: variações interpretativas de condução temporal, como accelerando, ritardando, rallentando, rubato e retorno ao tempo de referência (a tempo), podem ser declaradas na família I/i, mediante descritores musicais autorais. Exemplo:

```text
BPM120 4R4 K4c4;
I(accelerando,ritardando,rubato);
4(c d e f)4
i1(4(g a b)4)
i2(4(c b a)5)
```

Os temporizadores, ataques e posições **nominais** permanecem determinísticos e a referência global não muda; a intenção qualifica o objeto e o executor pode realizar uma variação temporal perceptível, inclusive nos intervalos entre ataques efetivos. Não há curva, magnitude de aceleração, duração efetiva, ponto de compensação do rubato ou política universal de sincronização inferível apenas do descritor. O executor deve declarar seu perfil interpretativo e preservar a informação mesmo quando não a realizar. A saída do escopo restaura a intenção superior, sem impor uma curva acústica de retorno. Não se reservam novos códigos alfabéticos oficiais nesta decisão.

Uma alteração objetiva do andamento, por exemplo de BPM120 para BPM90 num ponto escrito, não se confunde com uma intenção. A sintaxe e a resolução de alterações locais exatas de BPM/UPM/R, bem como mapas quantitativos de andamento, permanecem pendentes. Na importação MIDI/MusicXML não substituir mudanças quantitativas por intenções qualitativas nem alegar equivalência métrica/temporal autoral quando apenas a cronologia nominal foi preservada.

#### X — Expressões

| Código | Expressão | Referência / identificação |
|---|---|---|
| `xa` | Alegre | Gioioso |
| `xt` | Triste | Mesto |
| `xs` | Sereno | Sereno |
| `xd` | Doce, delicado | Dolce |
| `xm` | Majestoso | Maestoso |
| `xg` | Brincalhão | Giocoso |
| `xp` | Apaixonado | Appassionato |
| `xi` | Inquieto, agitado | Agitato |
| `xh` | Heroico | Eroico |
| `xn` | Melancólico | Malinconico |
| `xf` | Furioso | Furioso |
| `xr` | Gracioso | Grazioso |
| `xo` | Solene | Solenne |
| `xu` | Misterioso | Misterioso |
| `xl` | Lamentoso | Lamentoso |
| `xx` | Ameaçador, sinistro | Sinistro |

#### T — Técnicas

| Código | Técnica | Referência / identificação |
|---|---|---|
| `ts` | Staccato | Articulação destacada |
| `tv` | Vibrato | Oscilação de altura |
| `tt` | Tremolo | Reiteração ou modulação conforme perfil |
| `tS` | Slide | Deslizamento entre alturas |
| `tl` | Legato | Conexão articulatória |
| `tp` | Pizzicato | Dedilhamento por pinçamento |
| `ta` | Acento | Ataque destacado |
| `tm` | Marcato | Articulação marcada |
| `tn` | Tenuto | Sustentação articulatória |
| `tg` | Glissando | Percurso entre alturas |
| `tr` | Trinado | Alternância ornamental |
| `th` | Harmônico | Produção de harmônicos |
| `tP` | Portamento | Condução deslizante entre alturas |

A aprovação das identidades não define automaticamente parâmetros, curvas, compatibilidade instrumental, duração sonora ou realização. A distinção operacional entre slide, glissando e portamento permanece aberta; não os tratar como sinônimos nem inventar sua execução. Ênfase (im) e marcato técnico (tm) qualificam dimensões diferentes. Dinâmicas convencionais p, pp, mf, f, ff não são incluídas como intenções ou emoções por esta aprovação.

Exemplos: `ib xa ts(4(e f g a)4)`, `ic xn tl(4(a g f e)4)`, `im xh tv(8(c e g)4)`. A seleção oficial independe de I/X/T declarados. A supressão zero abrange seletores oficiais e autorais. Para I/X, a aglutinação de seletores de famílias diferentes continua válida quando inequívoca; não se introduz aglutinação de vários índices alfabéticos dentro da mesma família por esta decisão. `ix` e `ixN` preservam a abreviação dupla anterior. A gramática integrada deverá testar fronteiras e colisões sem recorrer à intenção presumida do autor.

### Esclarecimentos autorais e de interpretação

Todo modificador abrange o objeto delimitado e seus descendentes, conforme a natureza da influência e do delimitador. Aninhamento não interrompe influência externa. I/X preservam suas regras de substituição por escopo; técnicas acumulam qualificações, sem presumir compatibilidade ou ordem acústica. Em `ts(tS{8a4 8c4} 8d4 8f4)`, staccato abrange os quatro eventos e slide relaciona A4→C4. `i0`, `x0` e `t0` suprimem apenas a própria família, restaurando o contexto superior imediato ao sair. Relações que cruzam regiões de supressão ainda exigem definição.

- `t1(...)` aplica a primeira técnica de T sobre uma sucessão; `t1[...]` sobre um paralelo; `t1{...}` sobre um domínio relacional. Somar durações de filhos de uma sucessão e tomar o máximo dos ramos paralelos continua válido mesmo quando há qualificação técnica. Chaves também somam durações nominais, sem perder sua natureza relacional. Não se infere a compatibilidade musical de qualquer técnica com qualquer objeto só pela forma sintática.
- A duração nominal não equivale à duração sonora efetiva; afinação acústica, envelopes, reataques e realização instrumental não devem ser confundidos com a estrutura. Uma técnica reconhecida mas sem perfil de realização não autoriza inventar regra normativa. `T(legato)` pode declarar a identidade musical legato, mas seu perfil detalhado não está definido nesta revisão.
- I descreve intenção musical e X descreve expressão musical; os itens devem ter significado musical compatível com a família. `X(alegre,sereno)` é exemplo; `X(mf,p,mp)` não é declaração válida de expressão: abreviações de dinâmica não são expressões. Não converter intensidade em emoção nem inventar indicações ausentes da fonte. T declara técnicas, não intenções ou expressões. Os catálogos oficiais iniciais I/i, X/x e T/t constam da seção de vocabulários; novas extensões dependem de aprovação.
- Listas I/X/T/U/S seguem a mesma forma parentetizada da §6.3; itens podem ser compostos. Vírgulas separam itens; ponto e vírgula ou quebra de linha separam estruturas completas no nível externo.
- Não tratar convenções importadas de linguagens de programação (por exemplo comentários `//`) como sintaxe aprovada. A ausência de implementação em NOTAL não torna uma construção inválida.
- Para facilitar a conferência do alfabeto: `c C d D e f F g G a A b` = Dó, Dó♯/Ré♭, Ré, Ré♯/Mi♭, Mi, Fá, Fá♯/Sol♭, Sol, Sol♯/Lá♭, Lá, Lá♯/Si♭, Si. `K2A4` indica modo maior, tônica Lá♯/Si♭ (segundo contexto musical), 2/4; `1(A A c)4` são três ataques sucessivos, não acorde.
- Com `BPM120 4R2`, uma unidade é uma colcheia (0,25 s), uma semínima tem 2 unidades e um compasso 2/4 tem 4. Para semicolcheias inteiras, `4R4` fornece uma unidade de 0,125 s. A escolha da grade deve preservar as durações reais da fonte.

### Estados da representação

Autoral: escrita original, com temporizadores, escopos, heranças e referências. Resolvida: atributos efetivos, identidades semânticas, relações e durações racionais exatas onde determinadas. Explícita: escrita Scripton que materializa atributos herdados e, quando possível sem perda, referências e repetições. Normalizada: grade temporal comum e temporizadores inteiros positivos onde a semântica permite. São estados da mesma expressão musical, não novos formatos normativos. Preservar fonte, árvore, relações e proveniência; uma representação computacional interna não constitui outra linguagem musical.

## Composição das regras gerais

As regras do Scripton são composicionais: construções válidas podem ser combinadas recursivamente sempre que respeitem suas fronteiras, tipos de objeto, escopos e demais restrições gerais. Não se exige uma autorização individual para cada combinação. Uma combinação não deve ser rejeitada apenas por não constar dos exemplos ou do corpus de testes. Contradições normativas devem ser diagnosticadas; lacunas de realização acústica não invalidam a estrutura ou os valores nominais determináveis. Limitações de implementação devem ser identificadas como tais, não como proibições da linguagem. Testes de combinações verificam a aplicação das regras gerais, não criam uma lista fechada de construções autorizadas.

## Algoritmo de referência para resolução e normalização

Aprovado pelo autor em 18/12/2026. Procedimento manual independente de implementação, aplicável também como referência do futuro Scripton Core. Seu objetivo é explicitar o máximo de informação dedutível da fonte, com valores absolutos e exatos sempre que determinados, sem inventar atributos ou realizar áudio. A especificação em prosa prevalece sobre a gramática preliminar. A expansão não é achatamento indiscriminado.

### Procedimento

1. **Reconhecimento léxico.** Percorrer a fonte preservando caixa, posições, fronteiras significativas, agrupamentos e contiguidade de prefixos/sufixos. Distinguir sinal temporal frontal e sinal de oitava posterior, tons justapostos e eventos separados, vírgulas de lista e separadores externos. Não reparar silenciosamente delimitadores, índices ou espaços ausentes.
2. **Coleta declarativa.** Identificar BPM, UPM, R, K/k, I, X, T, U e S globais no nível externo (distinguir K/k contíguo a um objeto delimitado); coletar todas as declarações antes de resolver referências, independentemente de sua posição textual. Manter ordem dos itens e das expressões musicais; detectar redundâncias conflitantes.
3. **Árvore estrutural.** Reconhecer eventos, acordes, pausas, sucessões, paralelos, relações, repetições, modificadores e referências. Associar prefixos e sufixos aos respectivos objetos. Preservar delimitadores, ordem, escopos, identidade e posição na fonte. Diagnosticar construções inválidas ou cuja interpretação não esteja especificada.
4. **Referências simbólicas.** Resolver seletores oficiais alfabéticos pelas tabelas da família e índices positivos pelas listas autorais; zero é supressão, não item. Verificar índices inexistentes, seleções implícitas e conflitos conforme as regras vigentes. Resolver dependências S acíclicas, inclusive antecipadas, sem fixar atributos dependentes do contexto de invocação. A expansão concreta de S deve preservar escopo e proveniência de cada ocorrência.
5. **Referências temporais.** Resolver B, P, magnitude e sinal de R, domínio global e figura da pulsação apenas quando dedutíveis, segundo §6.1 e §6.2. Manter referências não determinadas como tais. Verificar consistência exata das frequências e razão; não inventar andamento, pulsação ou domínio.
6. **Herança por ocorrência.** Percorrer a árvore de fora para dentro, carregando contexto de magnitude, domínio, oitava, métrica e tonalidade, independentemente. O atributo explícito prevalece; na ausência, usar o ancestral aplicável mais próximo. Resolver S no contexto de cada invocação; sinais internos explícitos prevalecem. Pausas não recebem oitava. Ao sair de um objeto, restaurar o contexto superior; não transmitir atributos entre irmãos. Diagnosticar atributos obrigatórios irresolúveis.
7. **Modificadores por ocorrência.** Determinar intenção, expressão, designação instrumental e técnicas efetivas, incluindo identidades e parâmetros declarados, segundo as regras de cada família. Propagar escopos aos descendentes elegíveis; I/X/U substituem a seleção herdada conforme suas regras, T acumula qualificações sem presumir compatibilidade ou ordem acústica. Zero suprime a própria família e aplicações internas podem restabelecê-la; a saída restaura o contexto superior. Preservar relações técnicas e não reduzir qualificações relacionais a propriedades isoladas de notas.
8. **Repetições e ocorrências.** Resolver a quantidade positiva de repetições e identificar as ocorrências na ordem estrutural. Uma repetição não equivale a uma nota sustentada. Preservar fronteiras e relações; não criar relações entre iterações sem fundamento normativo. A materialização pode ser simbólica ou preguiçosa quando a expansão física for impraticável.
9. **Valores absolutos.** Resolver alturas simbólicas como pares (tom cromático, oitava inteira absoluta), duração nominal racional em segundos e posições relativas à origem temporal da composição (origem zero), conforme as equações abaixo. Preservar eventos simultâneos, pausas, identidade, qualificações e relações. Quando uma propriedade depender de uma semântica ainda aberta, registrar a indeterminação e seu motivo, sem impedir a resolução independente das demais propriedades.
10. **Explicitação e normalização opcional.** Produzir Scripton com atributos locais explícitos, preservando estruturas necessárias, referências sem expansão segura e qualificações relacionais. Quando houver um conjunto temporal exato e finito de valores positivos a preservar, calcular MDUM segundo §6.1, converter para domínio multiplicativo e verificar equivalência estrutural e temporal. Não modificar a fonte autoral. A compactação inversa só é aceitável se preservar a semântica verificável; não precisa recuperar os mesmos caracteres.

### Resolução temporal e estrutural

Para cada evento ou pausa com magnitude n>0, aplicar D(+n)=60n/P ou D(-n)=60/(Bn). Usar aritmética racional exata, não arredondamento intermediário. Se o domínio ou sua frequência não estiver determinado, não atribuir duração física por conveniência.

Para um objeto com origem nominal a:

- Evento ou pausa: início a; término nominal a+D, se D determinado. As alturas de um acorde compartilham a duração e origem do evento.
- Sucessão: cada filho começa na origem a mais a soma das durações dos filhos anteriores; duração do bloco é a soma.
- Paralelo: todos os ramos começam em a; duração do bloco é o máximo das durações dos ramos, quando determinado.
- Repetição de um objeto B por N: a ocorrência j (0 a N−1) começa em a+j×D(B), quando D(B) determinado; duração total N×D(B).
- Transição: somar as durações nominais dos estados ordenados e posicioná-los cumulativamente, tal como na sucessão quanto à aritmética, preservando a árvore relacional e as técnicas. A realização não acrescenta tempo e cabe na janela nominal da nota de origem; não inferir curva, ataques efetivos ou pareamento de vozes.

Um valor absoluto é uma propriedade deduzida sem dependência de herança ainda não resolvida; não implica medição acústica ou horário civil. Em particular, oitava e tom absolutos não determinam frequência em Hz sem afinação. Intensidade em dB, envelopes, duração sonora efetiva, curvas e interpretação emocional quantitativa não são inferidos. A ausência de intenção, expressão ou técnica explícita ou herdada não equivale a um descritor emocional neutro; conservar a distinção entre ausência e supressão explícita.

### Exemplo manual verificável

Fonte adensada:

```text
BPM120;4R-1;ts(4(e f 8(d a))4)
```

B=120, P=120, razão −1, domínio divisivo, pulsação de semínima. Magnitudes herdadas 4, 4, 8, 8; oitava 4; staccato em todos os eventos. Não há I ou X aplicados.

| Evento | Altura | Domínio e magnitude | Início nominal (s) | Duração (s) | Término nominal (s) | Técnica |
|---|---|---|---|---|---|---|
| 1 | E4 | -4 | 0 | 1/8 | 1/8 | ts |
| 2 | F4 | -4 | 1/8 | 1/8 | 1/4 | ts |
| 3 | D4 | -8 | 1/4 | 1/16 | 5/16 | ts |
| 4 | A4 | -8 | 5/16 | 1/16 | 3/8 | ts |

Expansão das heranças, mantendo o escopo externo:

```text
BPM120;4R-1;ts(4e4 4f4 8d4 8a4)
```

Escrita explícita, incluindo o domínio de cada evento:

```text
BPM120;4R-1;ts(-4e4 -4f4 -8d4 -8a4)
```

A unidade comum máxima é 1/16 s (MMC dos denominadores 16; MDC dos numeradores ajustados 1), P_N=960 UPM, razão +8, preservando BPM e figura da pulsação. Forma normalizada:

```text
BPM120;UPM960;4R8;ts(+2e4 +2f4 +1d4 +1a4)
```

As formas têm quatro eventos com as mesmas alturas, qualificações, posições e durações nominais; duração total 3/8 s. A árvore original e a fonte permanecem disponíveis. A equivalência não afirma identidade acústica entre executores.

Segundo exemplo de preservação estrutural: `BPM120;4R-1;ts(tS{8a4 8c4} 8d4 8f4)`. Os quatro estados têm duração individual de referência 1/16 s, domínio divisivo, oitava 4 e staccato; slide relaciona A4→C4. A duração nominal da transição é 1/8 s e a do trecho completo é 1/4 s. Os inícios nominais são 0, 1/16, 1/8 e 3/16 s; não são necessariamente ataques acústicos. Uma forma explícita preserva as chaves: `BPM120;4R-1;ts(tS{-8a4 -8c4} -8d4 -8f4)`.

### Operações de referência e critérios de verificação

Os nomes abaixo descrevem responsabilidades conceituais, não assinaturas obrigatórias de API:

| Operação | Resultado |
|---|---|
| parse | Árvore sintática e fronteiras de fonte |
| validate | Conformidade estrutural e semântica, com diagnósticos |
| resolve | Atributos, identidades, relações e valores absolutos determináveis |
| expand | Scripton explícito, preservando escopos relevantes |
| normalize | Scripton em referência temporal comum exata, quando possível |
| compact | Scripton adensado semanticamente equivalente, quando possível |
| compare | Comparação das propriedades musicais resolvidas e indicação de propriedades indeterminadas |

Verificar, para cada transformação, alturas, durações, posições, ordem, simultaneidade, repetição, qualificações, supressões e relações pertinentes. Igualdade de duração isolada não comprova equivalência. Uma comparação com propriedades necessárias indeterminadas deve indicar a limitação, não declarar equivalência integral sem prova. Distinguir fonte inválida, semântica ainda não especificada e incapacidade de implementação. Limites de recursos devem gerar diagnóstico explícito; nunca truncar ou arredondar silenciosamente.

O processador oficial trabalha com a linguagem Scripton. Conversão para partitura, quadratura, cifras, MIDI, MusicXML ou outros formatos e realização sonora são responsabilidades de aplicações consumidoras e seus adaptadores. O NOTAL é a bancada de referência para demonstração, integração e conformidade, não autoridade normativa. Este algoritmo é uma referência manual aprovada, não uma alegação de implementação ou homologação executável.


## Gramática de referência — esboço não normativo

A EBNF abaixo consolida as produções preliminares históricas, não é uma gramática completa nem executável. As regras em prosa prevalecem; descritores, parâmetros e integração completa das técnicas ainda precisam ser formalizados; as regras de oitavas e fronteiras estão decididas na prosa. `separacao_externa`, `descritor_ix`, `descritor_u` e `letra_ascii` são categorias auxiliares ainda não completamente definidas. As formas de transição e parâmetros não prometem realização acústica. A sequência máxima de dígitos é um índice único (t12, nunca t1 seguido de t2); agrupar tons contíguos maximamente até oitava ou fim do evento. Não inferir equivalência entre árvores distintas só pela duração. 

```ebnf
tom = "c" | "C" | "d" | "D" | "e" | "f" | "F" | "g" | "G" | "a" | "A" | "b" ;
digito = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" ;
inteiro = digito, { digito } ;
sinal = "+" | "-" ;
duracao = [ sinal ], inteiro ;
oitava = [ "-" ], inteiro ;
grupo = tom, { tom }, [ oitava ] ;
evento = [ duracao ], ( "p" | grupo, { grupo } ) ;
sequencial = "(", lista, ")" ;
paralelo = "[", lista, "]" ;
bloco = [ duracao ], ( sequencial | paralelo ), [ oitava ] ;
dominio_local = sinal, ( sequencial | paralelo ) ;
referencia = "s", inteiro ;
modificador = seletor_duplo | seletor_simples | seletor_u ;
seletor_u = "u", [ inteiro ] ;
seletor_duplo = "ix", [ indice_ix ] ;
seletor_simples = "i", [ indice_ix | codigo_i ] | "x", [ indice_ix | codigo_x ] ;
codigo_i = "i" | "d" | "m" | "c" | "l" | "s" | "b" | "f" | "e" | "r" ;
codigo_x = "a" | "t" | "s" | "d" | "m" | "g" | "p" | "i" | "h" | "n" | "f" | "r" | "o" | "u" | "l" | "x" ;
indice_ix = "0" | inteiro ;
expressao = { modificador, espaco }, ( evento | bloco | referencia | dominio_local | aplicacao_tecnica | ton_metrica_local ), [ "^", inteiro ] ;
lista = expressao, { fronteira, expressao } ;
espaco = branco, { branco } ;
branco = " " | ? tabulação ? | ? quebra de linha ? ;
fronteira = espaco | ? fronteira inequívoca por delimitador, sem separar componentes contíguos ? ;

racional = inteiro, [ ( "." | "/" ), inteiro ] ;
frequencia = ( "BPM" | "UPM" ), racional ;
figura = inteiro_positivo, [ "/", inteiro_positivo ] ;
(* Sem barra: 1/d; com barra: n/d. Ambos os termos positivos. *)
razao = [ figura ], "R", [ sinal ], racional ;
ton_metrica = ( "K" | "k" ), inteiro, tom, inteiro ;
ton_metrica_local = ton_metrica, ( sequencial | paralelo | transicao ) ;
(* O descritor local é contíguo ao delimitador; o global é separado do objeto. *)
declaracao_fixa = frequencia | razao | ton_metrica ;

lista_declarada = lista_ix | lista_s | lista_t | lista_u ;
lista_u = "U", [ ":" ], "(", descritor_u, { ",", descritor_u }, ")" ;
lista_ix = ( "I" | "X" ), [ ":" ], "(", descritor_ix, { ",", descritor_ix }, ")" ;
lista_s = "S", [ ":" ], "(", lista, { ",", lista }, ")" ;
lista_t = "T", [ ":" ], "(", item_tecnica, { ",", item_tecnica }, ")" ;

documento = elemento_externo, { separacao_externa, elemento_externo } ;
elemento_externo = declaracao_global | expressao ;
declaracao_global = declaracao_fixa | lista_declarada ;

transicao = "{", lista, "}" ;
slide_transicao = "tS", transicao ;

digito_nao_zero = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" ;
indice_tecnica = digito_nao_zero, { digito } ;
codigo_tecnica = "s" | "v" | "t" | "S" | "l" | "p" | "a" | "m" | "n" | "g" | "r" | "h" | "P" ;
atomo_tecnica = indice_tecnica | codigo_tecnica ;
seletor_tecnica = "t", ( "0" | atomo_tecnica, { atomo_tecnica } ) ;
aplicacao_tecnica = seletor_tecnica, ( sequencial | paralelo | transicao ) ;
letra_minuscula = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m" | "n" | "o" | "p" | "q" | "r" | "s" | "t" | "u" | "v" | "w" | "x" | "y" | "z" ;
segmento = letra_minuscula, { letra_minuscula | digito | "_" } ;
identidade_tecnica = segmento, { ".", segmento } ;
numero_parametro = [ "+" | "-" ], inteiro, [ "/", inteiro ] ;
unidade_parametro = letra_ascii, { letra_ascii } ;
parametro_tecnica = segmento, "=", numero_parametro, [ unidade_parametro ] ;
item_tecnica = identidade_tecnica, [ "(", parametro_tecnica, { ",", parametro_tecnica }, ")" ] ;
```

## Corpus de conformidade teórica — expectativas, não homologação

Casos normativos de expectativa derivados da revisão histórica. Este corpus não foi reexecutado nesta migração; o NOTAL não é um interpretador de conformidade integral. Durações em unidades da referência multiplicativa, com domínio multiplicativo nos exemplos iniciais, salvo indicação contrária.

| Entrada | Resultado esperado |
|---|---|
| `1e4` | E4, 1 |
| `5p` | silêncio, 5 |
| `1ceg4` | C4 E4 G4 simultâneos, 1 |
| `1ceg3ce4` | C3 E3 G3 C4 E4 simultâneos, 1 |
| `1(c d e)4` | três eventos, 3 |
| `2(ceg)4` | acorde, 2 |
| `1(c d 2e f5)4` | C4 D4 E4 F5, 5 |
| `1(c p e)4` | C4 pausa E4, 3 |
| `[4c3 1(c d e f)4]` | paralelo, 4 |
| `[2c3 1eg4]` | paralelo de durações distintas, 2 |
| `(1c4 2e4)^3` | nove unidades |
| `1c4^4` | quatro ataques, 4 |
| `4c4` | um evento sustentado, 4 |
| `4(c d e)4` | 12 unidades; uma pulsação quando R12 |

Exemplo de referência (28 unidades; 3,5 segundos a 120 BPM e R4):
```text
BPM120
R4
I(ataque,intenso)
X(alegre,eufórico)
S(4(gfa)4,4(ae)4)

i2 x1 (4e4 s1 s2 8f4 8g4)
```

Casos negativos propostos: 1/3e4 e 0.5e4 (temporizadores escritos não inteiros), 0e4 (duração zero), e4 fora de herança (duração ausente), 1e fora de herança (oitava ausente), 1p4 (oitava em pausa explícita), s0 ou referência inexistente, S com referência circular, bloco não fechado, repetição negativa. As regras definitivas de diagnóstico e limites de expansão serão elaboradas antes da implementação.

### Referências e razão

| Cabeçalho | Resultado esperado |
|---|---|
| `BPM120` | negativo, pulsação 1/2 s, UPM não definida |
| `UPM480` | positivo, unidade 1/8 s, BPM não definido |
| `BPM120 R12` | positivo, UPM=1440 |
| `BPM120 R-12` | negativo, UPM=1440 |
| `UPM480 R4` | positivo, BPM=120 |
| `UPM480 R-4` | negativo, BPM=120 |
| `BPM120 UPM480 R-4` | consistente |
| `BPM120 UPM480` | razão de magnitude 4, domínio global indeterminado |
| `BPM120 UPM480 R2` | inconsistente |
| `R4` | referência física insuficiente |
| `BPM120 R3/2` | positivo, UPM=180 |
| `R0`, `UPM0` | inválidos |

### Dualidade e escopo

Com BPM120 R1:

| Expressão | Duração nominal |
|---|---|
| `+4c4` | 2 s |
| `-4c4` | 1/8 s |
| `-1c4` e `+1c4` | 1/2 s cada |
| `-2c4 -2d4` | 1/2 s |
| `-3(c d e)4` | 1/2 s (três eventos) |
| `-(4c4 2d4 1e4)` | 7/8 s |
| `+(4c4 2d4 1e4)` | 7/2 s |
| `[-4c4 +2e4]` | 1 s |
| `(-3c4)^3` | 1/2 s (três ataques) |
| `-0c4`, `+0c4` | inválidos |
| `4(c -(d e) f)4` | 17/4 s, herança da magnitude |
| `-4(c d e)4`, `-(4(c d e)4)`, `(-4c4 -4d4 -4e4)` | 3/8 s cada |
| `-(-4c4)` | 1/8 s, seleção absoluta |
| `(i1 x2)` | inválido, modificadores sem objeto |

Com BPM120 R1 e declaração `S 4(c d e)4` em linha própria, `s1 -(s1)` dura 6 s + 3/8 s. Com BPM120 R4, +4c4 e -1c4 duram 1/2 s, mas +1c4 dura 1/8 s. BPM120 com +2c4 é irresolúvel sem UPM ou R. UPM480 com -2c4 é irresolúvel sem BPM ou R. BPM120 UPM480 com 4c4 é ambíguo, com +4c4 é resolúvel.

### Normalização

BPM120 R1 com `-(4c4 3d4 2e4) +(2f4)` normaliza para `3c4 4d4 6e4 24f4` sob BPM120 R12 (UPM=1440), total 37/24 s.
BPM120 com `4c4 4d4 2e4 1f4` equivale a UPM480 R4 com `1c4 1d4 2e4 4f4`, total 1 s.
BPM120 com `2c4 3d4 4e4 8f4` normaliza para UPM2880 R24 com `12c4 8d4 6e4 3f4`, total 29/48 s.
Nota sustentada de 3/2 pulsação: BPM120 R2 com `3c4`, 3/4 s e um ataque.
Grade preliminar P_N=180, B=120: alinhamento métrico refina P_N para 360, R=3. Sem exigência métrica, R=3/2 permanece válido. Verificar posições, alturas, ataques e atributos, não apenas duração total. Nenhum caso foi executado por interpretador.

### Cabeçalho compacto e métrica

| Entrada | Resultado esperado |
|---|---|
| `BPM48 3/8R3 K6c8` | UPM144; domínio +; Dó maior; 6/8; 2 pulsações, 6 unidades e 5/2 s por compasso |
| `BPM120 4R12 K6c8` | UPM1440; domínio +; 3 pulsações, 36 unidades e 3/2 s por compasso |
| `BPM120 3/8R-12 k6c8` | UPM1440; domínio −; Dó menor; 2 pulsações, 24 unidades e 1 s por compasso |
| `UPM480 R4 K4F4` | BPM120; Fá sustenido maior; 4/4; figura da pulsação não determinada |
| `BPM120 K4c4` | domínio −; figura e duração do compasso não determinadas sem convenção adicional |
| `BPM0`, `R0`, `0R3`, `K0c8`, `K6c0` | inválidos |
| `BPM:48;` | equivalente a BPM48 |

A figura de pulsação não altera a resolução física de eventos: com BPM48 3/8R3, 1c4 dura 5/12 s e -1c4 dura 5/4 s. Com BPM48 3/8R-3, 1c4 dura 5/4 s. A métrica não implica automaticamente acentos, limites de compassos ou validação de anacruse. Preservar K/k e figura ao normalizar. O exemplo de cabeçalho não valida por si uma transcrição musical completa.

### Flexibilidade lexical e escrita linear

Exemplos equivalentes:
```text
BPM120 4R4 K4c4 I(suave,intenso) X(alegre,sereno) S(4(c d e)4,2(g f e)4) i1 x2 (s1 s2)
```
```text
BPM120;4R4;K4c4;I(suave,intenso);X(alegre,sereno);S(4(c d e)4,2(g f e)4);i1 x2 (s1 s2)
```
```text
BPM120
4R4
K4c4
I:(suave, intenso)
X:(alegre, sereno)
S:(4(c d e)4, 2(g f e)4)
i1 x2 (s1 s2)
```
As três entradas devem gerar a mesma estrutura semântica: BPM120, razão +4, semínima, Dó maior, 4/4, dois descritores I, dois X, dois S e corpo com s1 seguido de s2. Duração nominal de 18 unidades (9/4 s). Comparar árvores após normalização lexical, não apenas duração. Testar também BPM120, BPM:120, BPM120; e BPM:120; como equivalentes; listas parentetizadas distribuídas em múltiplas linhas; vírgulas e agrupamentos internos. Rejeitar listas abertas sem parênteses, S; antes de conteúdo e delimitadores desequilibrados. Preservar o valor racional de 3/8R3 e o sinal de R-3. Casos propostos, não executados.

### Independência posicional declarativa

Exemplos equivalentes:
```text
BPM120 4R4 K4c4 I(suave,intenso) X(alegre,sereno) S(4(c d e)4,2(g f e)4) i1 x2 (s1 s2)
```
```text
i1 x2 (s1 s2) S(4(c d e)4,2(g f e)4) X(alegre,sereno) I(suave,intenso) K4c4 4R4 BPM120
```

Ambas as entradas têm a mesma estrutura resolvida e duração de 18 unidades (9/4 s). Casos adicionais:

| Entrada | Resultado esperado |
|---|---|
| `4c4 BPM120 R4 4d4` | C4 seguido de D4; 1 s |
| `s1 S(s2,4c4) BPM120 R4` | Referência antecipada válida; C4, 1/2 s |
| `s1 S(s2,s1) BPM120 R4` | Inválido: ciclo indireto |
| `s1 S(s1) BPM120 R4` | Inválido: ciclo direto |
| `s2 S(4c4) BPM120 R4` | Inválido: índice inexistente |
| `BPM120 4c4 BPM120 R4` | Redundância consistente; 1/2 s |
| `BPM120 4c4 BPM90 R4` | Inválido: conflito global |
| `I(suave,intenso) I(intenso,suave) BPM120 R4 i1 4c4` | Inválido: conflito de lista indexada |
| `BPM120 R4 (4c4 BPM90 4d4)` | Inválido: declaração dentro de bloco musical |

Testar também inversão de itens I/X/S e inversão de eventos sequenciais: essas alterações não são equivalências posicionais. Os casos são propostas, não testes executados.

### Aglutinação, seleção implícita e supressão I/X

Nos casos históricos deste quadro, a,b,c,d são metavariáveis de descritores musicais válidos: ao instanciar, usar intenções e expressões reais de suas famílias, não letras arbitrárias como o conteúdo literal de I/X. Em todos os casos, o prefixo temporal é `BPM120 4R4`, salvo indicação diversa. Estes são casos de conformidade propostos, ainda não executados no NOTAL.

| Entrada adicional | Resultado esperado |
|---|---|
| `I(a,b) X(c,d) ix2 4c4` | intenção b, expressão d |
| `I(a,b) X(c,d) i1x2 4c4` | intenção a, expressão d |
| `I(a,b) X(c,d) x2i1 4c4` | equivalente ao anterior |
| `ix 4c4 I(a) X(b)` | intenção a, expressão b; referência antecipada |
| `i 4c4 I(a)` | intenção a |
| `x 4c4 X(b)` | expressão b |
| `I(a,b) X(c) ix 4c4` | inválido: intenção ambígua |
| `ix 4c4 I(a)` | inválido: X ausente |
| `I(a) X(b,c) ix2 4c4` | inválido: i2 inexistente |
| `ix0 4c4` | válido, ambas ausentes, sem exigir listas |
| `I(a) X(b) ix1 (4c4 i0 4d4 x0 4e4 ix0 4f4 4g4)` | pares (a,b), (ausente,b), (a,ausente), (ausente,ausente), (a,b); 20 unidades |
| `I(a,b) X(c) ix1 (i0 (4c4 i2 4d4 4e4) 4f4)` | pares (ausente,c), (b,c), (ausente,c), (a,c) |
| `I(a) X(b) ix1 [i0 s1 s1] S(4c4)` | dois ramos simultâneos, (ausente,b) e (a,b) |
| `I(a) X(b) i0x1 4c4` | ausência de intenção, expressão b |
| `I(a) i0 i1 4c4` | inválido: seletores contraditórios no mesmo prefixo |
| `I(a) i1 i1 4c4` | redundância válida |
| `ix0 4p` | inválido: ausência de objeto tonal |
| `s0 S(4c4)` | inválido: zero não é índice S |
| `0c4` | inválido: temporizador zero |
| `4c4^0` | inválido: repetição zero |

A comparação deve preservar as durações e os escopos de cada família. Supressão explícita não deve ser descartada ao normalizar uma estrutura reutilizável.

### Restauração do superior imediato

Com `BPM120 4R4 I(suave,intenso) X(sereno,alegre) ix1 (4c4 ix2 (4d4 ix0 (4e4 4f4) 4g4) 4a4)`, exigir pares efetivos (1,1), (2,2), (0,0), (0,0), (2,2), (1,1), duração total de 24 unidades (3 s). Caso proposto, não executado.

### Independência dos metadados

Casos de conformidade conceituais (sem impor formato de serialização, ainda em estudo): resolver `BPM120 4R4 4e4` sem metadados e com cada uma das indicações de violão padrão (corda 1/casa 0; corda 2/casa 5; corda 3/casa 9). Exigir Mi4, ataque zero, duração nominal 1/2 s e a mesma estrutura em todos os casos. Alterar clave ou instrumento, ou remover os metadados, preserva a resolução. Uma digitação incompatível deve gerar diagnóstico do adaptador, não alteração silenciosa da altura. A reprodução pode variar em timbre. Casos propostos, não executados.

### Transições — casos candidatos ainda não executados

Com BPM120 R4:

| Entrada | Expectativa |
|---|---|
| `tS{4e4 4g4 4a4}` | E4→G4→A4; três estados nominais de 1/2 s |
| `tS{4(e g a)4}` | Mesmas alturas, durações de origem e relações; árvore distinta |
| `tS{4a4 4g4 4e4}` | Direção inversa |
| `tS{4e4 4g4` | Delimitador não fechado: erro |

A duração nominal é 3/2 s nos três exemplos completos, pela regra geral de soma; não é medição de áudio. Testar ainda composição com técnicas individuais, aninhamento e referências S; decisões sobre ataques, curvas e pareamento de vozes permanecem pendentes. Ver a seção de transições deste documento.

### Perfil alpha de técnicas e transições

A execução automatizada histórica do subconjunto implementado está em [notal/tests/techniques-alpha.test.ts](https://github.com/phennyxz/notam/blob/73869eabfffc67e12f4520403ff6045069b9162b/notal/tests/techniques-alpha.test.ts); critérios e lacunas adicionais constam de [requisitos alpha históricos](https://github.com/phennyxz/notam/blob/73869eabfffc67e12f4520403ff6045069b9162b/reports/NOTAL-ALPHA-REQUIREMENTS.md). Os resultados históricos acima não são alterados. O núcleo diferencia árvore, fonte e relações, mas a serialização atual devolve a fonte original e a grade ainda rejeita projeção de técnicas/transições. O motor de áudio é um perfil experimental e não estabelece semântica normativa para execução de transições.


### Casos adicionais da consolidação

| Caso (com BPM120 4R2 quando necessário) | Expectativa |
|---|---|
| `K2A4` | Maior, Lá♯/Si♭, 2/4 |
| `1(A A c)4` | Três ataques sucessivos, 3 unidades |
| `1Ac4` | Duas alturas simultâneas, 1 unidade |
| `4f5^3` | Três ataques, 12 unidades |
| `12f5` | Um ataque sustentado, 12 unidades |
| `T(staccato) t1(1g5 1f5)` | Sucessão qualificada, 2 unidades (0,5 s) |
| `T(staccato) t1[1g5 1f5]` | Paralelo qualificado, 1 unidade (0,25 s) |
| `t1(1g5 1f5) T(staccato)` | Referência antecipada resolvível |
| `ts(1g5 t0(1f5) 1e5)` | Três unidades; técnica externa no primeiro e terceiro eventos, suprimida no segundo |
| `X(mf,p,mp)` | Uso inadequado da família X |
| `// comentário` | Convenção não normatizada |

### Casos dos esclarecimentos autorais finais (não executados)

Com BPM120 R4, salvo indicação contrária:

| Entrada | Expectativa |
|---|---|
| `4c0`, `4c-1` | Oitavas absolutas 0 e -1, cada evento 1/2 s |
| `4ceg-1ce0` | Acorde C-1 E-1 G-1 C0 E0, 1/2 s |
| `4(c d e)-2` | Três eventos na oitava -2, 3/2 s |
| `-4c-1` | C-1, 1/8 s |
| `999e4`, `-999e4` | 999/8 s e 1/1998 s, respectivamente |
| `4c4 999p 4e4` | Pausa não encerra; total 1007/8 s |
| `9007199254740993e4` | Duração exata 9007199254740993/8 s ou diagnóstico de capacidade |
| `4(e f 8d 8a)4` | Quatro eventos, 3 s |
| `4(ef)4`, `4(e8d8a)4` | Acordes E4 F4 e E8 D8 A4, respectivamente |
| `T(staccato,vibrato)`, `T:(staccato,vibrato)` | Mesma lista |
| `T: staccato,vibrato;` | Inválido nesta revisão: ausência de parênteses |
| `S(4(e f)4 8(d a)4,4c5)` | Dois itens; primeiro contém quatro eventos |
| `ts(tS{8a4 8c4} 8d4 8f4)` | Staccato em todos; slide A4→C4, sem presumir realização |
| `ts(4c4 t0(4d4 tv(4e4)) 4f4)` | Staccato, nenhuma técnica herdada, vibrato, staccato |
| `ts(4(e f 8(d a))4)`, `ts(4e4 4f4 8d4 8a4)` | Mesmas qualificações e duração nominal, árvores distintas |

Comparar também escrita compacta e expandida, espaços opcionais junto a delimitadores e preservação de fronteiras entre elementos. Não exigir execução acústica para validar estrutura.

### Casos de vocabulário oficial — expectativas não executadas

| Entrada | Expectativa |
|---|---|
| `ib xa ts(4(e f)4)` | Vigor, alegria, staccato sem listas autorais |
| `I(suave) X(sereno) T(legato) i1 x1 t1(4c4)` | Referências exclusivamente autorais |
| `im xh tm(4c4)` | Ênfase, heroísmo e marcato técnico independentes |
| `xs(4c4 x0(4d4) 4e4)` | Serenidade, supressão, restauração |
| `ts(4c4 t0(4d4 tl(4e4)) 4f4)` | Staccato, supressão, legato, staccato |
| `tS{4c4 4d4}` | Slide; não confundir com ts |
| `I(suave) X(sereno) ix1(4c4)` | Abreviação dupla numérica preservada |

### Conformidade temporal das transições

| Entrada (BPM120;4R-1) | Resultado nominal |
|---|---|
| `tS{4e4 4g4} 4a4` | 3/8 s; A4 inicia em 1/4 s |
| `ts(tS{8a4 8c4} 8d4 8f4)` | 1/4 s; relação A4→C4 preservada |
| `{[4c4 8e4] 4g4}` | 1/4 s; paralelo interno conserva máximo |
| `tS{4e4 4g4}^2` | 1/2 s; duas ocorrências relacionais |

### Conformidade da figura racional de pulsação

| Declaração | Figura em semibreves |
|---|---|
| `4R4`, `1/4R4`, `2/8R4` | 1/4, equivalentes |
| `3/8R4` | 3/8, semínima pontuada |
| `3/16R4` | 3/16, colcheia pontuada |
| `7/32R4` | 7/32, colcheia duplamente pontuada |
| `12R4`, `1/12R4` | 1/12, equivalentes |
| `20R4`, `40R4` | 1/20, 1/40 |
| `3/8R-4` | 3/8; domínio divisivo |
| `4.R4`, `0R4`, `0/8R4`, `3/0R4`, `-3/8R4` | Inválidas |

A figura é metadado métrico exato, não altera a aritmética dos temporizadores nem impõe agrupamentos. Casos de expectativa normativa.

### Escopo métrico/tonal e intenção temporal — expectativas de conformidade

Com `BPM120 4R4 K4c4`, salvo indicação diversa:

| Entrada adicional | Expectativa |
|---|---|
| `4c4 K3c4(4d4 4e4) 4f4` | 4/4, 3/4, 3/4, 4/4; 2 s nominais |
| `K3c4(4c4 k2a4(4d4) 4e4) 4f4` | Dó maior 3/4, Lá menor 2/4, Dó maior 3/4, Dó maior 4/4; alturas escritas intactas, 2 s |
| `[K3c4(4c4) k2a4(4e4)]` | Contextos independentes em paralelo; 1/2 s |
| `S(4c4) K3c4(s1) s1` | Contextos da invocação: 3/4 e 4/4; 1 s |
| `K3c4(4p 4c4)^2` | Escopo preservado em cada iteração; 2 s |
| `K3c4 4d4` | Conflito com K4c4 global; não é alteração local |
| `I(accelerando,ritardando,rubato) i1(4c4 i2(4d4) 4e4) i3(4f4)` | Intenções 1,2,1,3; 2 s nominais; tempo efetivo depende do perfil do executor |

Casos de expectativa normativa, não testes executados. Comparar também a integridade do contexto por ocorrência e a preservação na normalização, além da cronologia das notas.

## Questões abertas e evolução

- Gramática integrada inequívoca e texto livre/escapes; limites computacionais de representação e expansão, versão de intercâmbio e diagnósticos.
- Fechamento de compassos, anacruse, agrupamento métrico, acentos, abreviações parciais de K/k, projeção de métricas simultâneas, mudanças locais objetivas de andamento e referência; perfis quantitativos de intenções temporais.
- Afinação de referência, distinção enarmônica, ligaduras e legato, intensidade/dinâmica, realização acústica de transições, curvas, reataques, sustentação final, pausas e pareamento de vozes.
- Ampliação dos catálogos oficiais I/X/T, códigos e parâmetros adicionais, compatibilidade de técnicas, supressão seletiva, multiplicidades, extensibilidade; proposta M/m não adotada. Letras, fonética, alinhamento silábico, coral, realização de ruído e percussão (a designação instrumental U/u é aprovada).
- Associação/serialização de metadados; conformidade interoperável, representações intermediárias, preservação da fonte; licença e governança ainda não escolhidas.

## Método de validação e decisões históricas

A validação deve separar: (1) coerência da especificação, (2) conformidade da implementação, (3) fidelidade da conversão musical, (4) integração da interface e (5) realização acústica. Uma implementação experimental pode falhar sem que a linguagem seja incoerente. O teste inverso também se aplica: aceitação pelo motor não comprova validade normativa. A comparação exata de alturas, ataques notados, escopos, relações e durações nominais deve preceder síntese. A síntese pode adotar um perfil declarado, sem modificar a norma.

A revisão externa experimental com DeepSeek (17–18/12/2026) revelou que diferentes branches comunicavam estados distintos de T/t; também identificou confusões de delimitadores, alfabeto e tempo, além de erro de autoria do assistente em X(mf,p,mp). A transcrição de Asa Branca para flauta ainda não foi homologada; a concordância em subtotais compartilhados não prova verificação independente. Não incorporar exemplos não verificados ao corpus normativo. Uma futura Skill poderá derivar deste documento, sem substituir a autoridade normativa.

Histórico preservado no repositório original, por referência imutável: [documentação da revisão de homologação](https://github.com/phennyxz/notam/tree/73869eabfffc67e12f4520403ff6045069b9162b/docs), [propostas de catálogo, gramática, colisões, exemplos e plano de testes](https://github.com/phennyxz/notam/tree/73869eabfffc67e12f4520403ff6045069b9162b/docs/propostas) e [relatórios de implementação NOTAL](https://github.com/phennyxz/notam/tree/73869eabfffc67e12f4520403ff6045069b9162b/reports). As propostas históricas não são promovidas automaticamente a regras. Preservam-se os 184 requisitos históricos e os registros de testes da aplicação.
