# Protocolo de Avaliação Experimental do Scripton

**Identificação:** SCRIPTON-PAE-001  
**Versão:** 0.1  
**Natureza:** Proposta de protocolo experimental  
**Data:** 19 de dezembro de 2026  
**Estado:** Aguardando aprovação metodológica

## 1. Objeto da pesquisa

Avaliar a capacidade do Scripton enquanto linguagem formal de representação musical, verificando sua expressividade estrutural, consistência matemática, determinismo, interoperabilidade e preservação da informação musical.

A avaliação deverá distinguir a linguagem de suas implementações, conversores, interfaces gráficas e mecanismos de execução acústica.

O protocolo não pressupõe a superioridade ou inferioridade do Scripton em relação aos sistemas existentes.

## 2. Questão de pesquisa

O Scripton é capaz de representar, transmitir e reconstruir informações musicais de maneira determinística, preservando as propriedades estruturais e temporais das composições representadas, dentro de seu escopo normativo?

## 3. Hipóteses

### H1 — Expressividade
O Scripton permite representar os fenômenos musicais abrangidos por sua especificação sem perda de informação normativa.

### H2 — Determinismo
Uma expressão válida, submetida às mesmas condições normativas, produzirá uma estrutura musical equivalente independentemente da quantidade de execuções.

### H3 — Equivalência representacional
Expressões sintaticamente distintas, mas semanticamente equivalentes, produzirão estruturas musicais equivalentes.

### H4 — Interoperabilidade
Informações musicais pertencentes ao domínio comum entre MusicXML e Scripton poderão ser convertidas sem perda ou alteração semântica.

### H5 — Equivalência acústica condicionada
Estruturas musicais equivalentes, submetidas ao mesmo mecanismo de síntese e às mesmas condições acústicas, produzirão resultados sonoros equivalentes.

### H6 — Preservação por adensamento
As operações de expansão, normalização e adensamento preservarão as propriedades semânticas abrangidas pela especificação.

As hipóteses serão avaliadas individualmente. A rejeição de uma hipótese não implicará automaticamente a rejeição das demais.

## 4. Delimitação dos componentes avaliados

| Componente | Objeto de avaliação |
|---|---|
| Scripton | Gramática, semântica e capacidade representacional |
| Scripton Core | Algoritmos normativos |
| Scripton.js | Fidelidade da implementação |
| Conversor MusicXML | Preservação da informação importada |
| Adensador | Preservação semântica após transformação |
| Executor | Realização temporal dos eventos |
| Sintetizador | Realização acústica |
| Infraestrutura de teste | Integridade das medições |

Uma falha deverá ser atribuída ao componente em que efetivamente se origina.

## 5. Referências experimentais

Serão utilizados:

- MusicXML Test Suite, mantida pelo W3C Music Notation Community Group.
- ASAP Dataset — Aligned Scores and Performances.
- Music21.
- MuseScore.
- Verovio.
- mir_eval.
- FluidSynth.
- Partituras originais e edições identificadas.
- Casos de controle com resultados calculados independentemente.

Nenhum interpretador será considerado individualmente uma referência infalível.

## 6. Constituição do corpus experimental

O corpus será dividido em quatro grupos.

### Grupo A — Controles analíticos

Expressões musicais elementares cujos resultados esperados possam ser determinados matematicamente antes da execução.

Deverão contemplar notas, pausas, acordes, oitavas, simultaneidades, sucessões, repetições, sustentações, heranças, modificadores, mudanças temporais e combinações recursivas.

### Grupo B — Conformidade externa

Casos provenientes da MusicXML Test Suite, classificados individualmente quanto à sua pertinência ao escopo normativo do Scripton.

A classificação deverá ocorrer antes da execução confirmatória.

### Grupo C — Composições completas

Amostra inicial:

| Período | Compositor | Obra |
|---|---|---|
| Barroco | J. S. Bach | Prelúdio BWV 846 |
| Clássico | Joseph Haydn | Quarteto Op. 9 nº 1 |
| Clássico | W. A. Mozart | Rondo alla Turca, K. 331 |
| Transição clássico-romântica | Beethoven | Für Elise |
| Romântico | Frédéric Chopin | Noturno Op. 9 nº 2 |
| Moderno | Erik Satie | Gymnopédie nº 1 |

As obras anteriormente utilizadas em experimentos exploratórios serão identificadas como casos de regressão, não como amostras inéditas.

### Grupo D — Validação independente

Composições selecionadas do ASAP Dataset e de outros corpora adequadamente licenciados, não utilizadas durante o desenvolvimento ou ajuste dos componentes avaliados.

A seleção deverá seguir critérios previamente registrados de diversidade musical, complexidade, instrumentação e disponibilidade de referências.

## 7. Variáveis experimentais

### Variáveis independentes

- Sistema de representação musical.
- Implementação ou interpretador.
- Composição submetida à avaliação.
- Transformação aplicada à representação.
- Complexidade estrutural da composição.

### Variáveis dependentes

- Quantidade de eventos.
- Alturas e oitavas.
- Instantes de ataque e encerramento.
- Durações.
- Relações de simultaneidade e sucessão.
- Sustentações e transições.
- Propriedades métricas e tonais.
- Preservação de modificadores normativos.
- Precisão, recall e F1.
- Diferenças acústicas.
- Tamanho das representações.
- Tempo de processamento e consumo de recursos.

### Variáveis controladas

- Versão dos programas.
- Arquivo musical de origem.
- Configuração de andamento.
- Resolução temporal.
- Instrumento e SoundFont.
- Intensidade dos eventos.
- Taxa de amostragem.
- Quantização.
- Configuração do sintetizador.
- Ambiente computacional.

## 8. Etapas experimentais

### E1 — Conformidade sintática

Submeter expressões válidas e inválidas ao analisador.

Resultado esperado: aceitar todas as expressões válidas do conjunto de controle e rejeitar as inválidas, conforme a especificação.

### E2 — Conformidade semântica e temporal

Comparar os eventos resolvidos com resultados previamente calculados utilizando aritmética racional exata.

Resultado esperado: identidade das propriedades normativas, sem tolerância para erros matemáticos.

### E3 — Determinismo

Executar cada caso de controle pelo menos dez vezes sob condições idênticas e comparar suas representações canônicas.

Resultado esperado: equivalência integral dos resultados em todas as repetições.

A concordância observada constitui evidência experimental de determinismo, não sua demonstração formal universal.

### E4 — Equivalência entre representações

Submeter expressões semanticamente equivalentes, escritas de maneiras distintas, ao processo de resolução.

Resultado esperado: preservação das estruturas e propriedades normativas.

### E5 — Interoperabilidade MusicXML

Converter os arquivos selecionados para Scripton e resolver as expressões resultantes.

Comparar os resultados com expectativas independentes, partituras originais e referências externas.

Resultado esperado: preservação integral das informações pertencentes ao domínio comum previamente estabelecido.

Propriedades não suportadas deverão ser explicitamente identificadas. Perdas silenciosas serão consideradas falhas.

### E6 — Adensamento e normalização

Comparar a representação explícita com suas formas expandidas, normalizadas e adensadas.

Resultado esperado: equivalência semântica integral.

A redução de tamanho será registrada separadamente, sem constituir requisito de validade musical.

### E7 — Comparação cruzada

Executar independentemente o MusicXML utilizando Music21, MuseScore e Verovio.

Comparar seus eventos com os eventos produzidos pelo Scripton.

Resultados discrepantes deverão ser inventariados e confrontados com a fonte musical.

A concordância majoritária será utilizada como mecanismo de diagnóstico, não como autoridade normativa definitiva.

### E8 — Equivalência acústica

Converter os eventos produzidos pelos sistemas em uma representação de execução comum e submetê-los ao FluidSynth, sob parâmetros idênticos.

Comparar os sinais resultantes.

Resultado esperado: identidade acústica quando houver identidade dos eventos de execução e determinismo do sintetizador.

Diferenças de interpretação, articulação ou expressão deverão ser registradas separadamente.

### E9 — Validação independente

Aplicar o protocolo ao corpus reservado, sem alterações nos componentes ou critérios durante a rodada.

Resultado esperado: verificar se os resultados obtidos nos grupos anteriores se reproduzem em composições não utilizadas no desenvolvimento.

## 9. Métricas de avaliação

### 9.1. Equivalência estrutural

Comparação exata das propriedades normativas.

Será registrada a quantidade de propriedades preservadas, divergentes, não suportadas e inconclusivas.

### 9.2. Correspondência de eventos

A correspondência será individual e não permitirá que uma única nota seja associada a múltiplas ocorrências.

Serão calculados:

- Precisão: eventos corretamente associados em relação aos eventos produzidos.
- Recall: eventos corretamente associados em relação aos eventos esperados.
- F1: média harmônica entre precisão e recall.

A altura deverá apresentar identidade no domínio cromático suportado.

### 9.3. Equivalência temporal

A avaliação normativa exigirá igualdade racional exata.

Para comparações entre representações MIDI, serão avaliadas adicionalmente as tolerâncias:

0, 1, 2, 5, 10, 20 e 50 milissegundos.

As tolerâncias deverão ser apresentadas integralmente, sem seleção posterior daquela que produzir o resultado mais favorável.

Será executado também o perfil convencional do mir_eval, identificado separadamente.

### 9.4. Equivalência acústica

Serão registrados:

- Identidade PCM.
- Hash SHA-256 do PCM.
- Erro quadrático médio — RMSE.
- Erro máximo absoluto.
- Diferença de duração.
- Relação sinal-ruído do erro, quando aplicável.

A identidade acústica não substituirá a avaliação estrutural, uma vez que estruturas distintas podem produzir resultados sonoros semelhantes ou idênticos.

### 9.5. Adensamento

Serão registrados o tamanho original, o tamanho adensado e a redução percentual.

A eficiência do adensamento somente será considerada válida quando acompanhada de equivalência semântica.

## 10. Tratamento de divergências

Cada divergência deverá receber um identificador único e registrar:

- Composição e localização.
- Evento ou propriedade esperada.
- Resultado observado.
- Sistema responsável pela produção do resultado.
- Evidência presente na fonte.
- Hipótese explicativa.
- Componente efetivamente responsável, quando determinado.
- Estado da investigação.

Nenhum resultado discrepante será descartado exclusivamente por afastar-se da média ou da maioria.

A exclusão de uma medição somente será admitida quando demonstrada sua invalidade metodológica, permanecendo preservados os resultados brutos e a justificativa da exclusão.

## 11. Classificação dos resultados

| Estado | Significado |
|---|---|
| PASS | Resultado satisfaz integralmente o critério estabelecido |
| FAIL | Resultado contraria o critério estabelecido |
| PARTIAL | Parte das propriedades avaliadas foi preservada |
| BLOCKED | Impedimento técnico impossibilitou a execução |
| OUT_OF_SCOPE | Fenômeno previamente classificado como externo ao escopo |
| UNSPECIFIED | Comportamento não determinado pela especificação |
| INCONCLUSIVE | Evidência insuficiente para julgamento |

Casos bloqueados, inconclusivos ou parcialmente atendidos não serão contabilizados como aprovações.

As taxas de conformidade deverão ser apresentadas juntamente com a cobertura experimental e a distribuição completa dos estados.

## 12. Critérios de aprovação

### Linguagem e implementação

Exigir 100% de conformidade nos casos normativos válidos efetivamente avaliados.

### Transformações semânticas

Exigir preservação integral das propriedades normativas.

### Interoperabilidade

Exigir preservação integral das propriedades pertencentes ao domínio comum declarado.

### Comparação externa

Utilizar os indicadores como evidências diagnósticas. Não estabelecer aprovação exclusivamente por concordância estatística.

### Equivalência acústica absoluta

Exigir identidade PCM sob condições controladas.

Qualquer critério de equivalência acústica aproximada deverá ser objeto de protocolo específico, definido antes da execução.

### Homologação

A homologação será limitada à versão, ao perfil normativo e ao corpus avaliados.

Não será extrapolada para toda a música ou para fenômenos não submetidos à avaliação.

## 13. Reprodutibilidade

Antes da execução deverão ser registrados:

- Versão e hash do protocolo.
- Versão e commit da especificação.
- Versão e commit das implementações.
- Identificação e hash dos arquivos de entrada.
- Versões das dependências.
- Configuração do ambiente experimental.
- Comandos de execução.
- Resultados esperados.
- Critérios de aprovação.
- Licenciamento e procedência dos materiais.

Os resultados brutos, relatórios, diagnósticos e artefatos permitidos pelas respectivas licenças deverão ser preservados.

## 14. Sequência de aplicação

1. Aprovar o protocolo.
2. Fixar as versões dos componentes.
3. Selecionar e identificar o corpus.
4. Classificar previamente o escopo dos casos.
5. Registrar as expectativas e os critérios.
6. Verificar os instrumentos de medição com controles conhecidos.
7. Executar os experimentos.
8. Preservar os resultados brutos.
9. Comparar resultados observados e esperados.
10. Investigar as divergências.
11. Elaborar o relatório experimental.
12. Submeter os resultados à revisão independente.

Qualquer alteração posterior no protocolo deverá originar uma nova versão e uma nova rodada experimental.

## 15. Princípio fundamental

O objetivo da avaliação não é demonstrar previamente a validade do Scripton, mas estabelecer condições objetivas nas quais suas propriedades possam ser confirmadas, contestadas ou refutadas.

Resultados negativos possuem valor científico e deverão ser documentados com o mesmo rigor dos resultados positivos.

A conclusão deverá decorrer das evidências produzidas, e não das expectativas dos desenvolvedores.

## Referências metodológicas

- [MusicXML Test Suite](https://github.com/w3c-cg/musicxmlTestSuite) — casos externos de interoperabilidade.
- [W3C MNX Converter](https://github.com/w3c-cg/mnxconverter) — comparação entre entradas e saídas esperadas.
- [mir_eval](https://mir-eval.readthedocs.io/stable/api/transcription.html) — correspondência de eventos musicais.
- [ASAP Dataset](https://zenodo.org/records/4245490) — partituras e referências de execução.
- [ACM Artifact Review](https://www.acm.org/publications/policies/artifact-review-and-badging-current) — reprodutibilidade experimental.
