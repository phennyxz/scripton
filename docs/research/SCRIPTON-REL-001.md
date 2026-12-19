# SCRIPTON-REL-001 — Relatório da primeira campanha experimental

**Estado:** consolidado para revisão, sem homologação geral.  
**Protocolo:** [PAE-001 v0.1](SCRIPTON-PAE-001.md).  
**Objeto congelado:** db00623af65fb08c507d661e6d948946788e9ad0.  
**Data:** 19/12/2026.

## Resumo
Foram executados 39 casos principais: 26 PASS, 12 INCONCLUSIVE, 1 OUT_OF_SCOPE (recusa correta), 0 FAIL registrados. A ausência de FAIL não demonstra ausência de defeitos. Nos 12 casos de obras completas, 2 foram convertidos e 10 recusados. Não há aprovação confirmatória de obras completas. Calibrações são contabilizadas separadamente. Nenhuma alteração no objeto congelado foi realizada durante a campanha.

## Resultados e rastreabilidade
| Rodada | Resultado | Registro |
|---|---|---|
| A | 15 PASS (10 válidos e 5 inválidos) | [A](results/EXP-001-A.json) |
| B1 | 6 PASS, 1 OUT_OF_SCOPE | [B1](results/EXP-001-B1.json) |
| B2 | 5 PASS | [B2](results/EXP-001-B2.json) |
| C0 | 6 PASS, 1 INCONCLUSIVE | [C0](results/EXP-001-C0.json) |
| C0B | 4 PASS, 4 EXPLORATORY; 12 notas nominais e 12 com staccato | [C0B](results/EXP-001-C0B.json) |
| C1 | 6 INCONCLUSIVE | [C1](results/EXP-001-C1.json) |
| D | 6 INCONCLUSIVE | [D](results/EXP-001-D.json) |

A: dez resoluções repetidas por caso válido, 100 resoluções, 65 verificações booleanas. B: 61 ataques esperados nos 11 casos aprovados; projeção nominal de alturas/tempo, não fidelidade gráfica, identidade de vozes ou cobertura de todas as técnicas.

## Hipóteses
| Hipótese | Parecer delimitado |
|---|---|
| H1 Expressividade | Evidência favorável no subconjunto analítico; não demonstra cobertura integral da especificação. |
| H2 Determinismo | Sustentada nos controles repetidos, não prova universal. |
| H3 Equivalência representacional | Sustentada nos pares e projeções avaliados, não em toda a gramática. |
| H4 Interoperabilidade | Sustentada em B para o domínio nominal declarado; inconclusiva em C/D. |
| H5 Equivalência acústica condicionada | Sustentada em controles com entradas iguais; C/D não oferecem confirmação de identidade PCM nem refutação da hipótese condicionada. |
| H6 Preservação por adensamento | Sustentada nas projeções dos dez controles válidos; cobertura integral não demonstrada. |

## Obras completas
| Obra | Eventos Scripton | F1 Music21 / MuseScore / Verovio a 5 ms |
|---|---:|---|
| BWV 846 | 533 | 99,44% / 100% / 96,06% |
| BWV 868 | 417 | 98,33% / 99,88% / 98,09% |

Music21 possui ambiguidades de extração nas duas obras; Verovio também em BWV 868. As métricas desses casos são diagnósticas. RMSE em PCM int16: BWV846 MuseScore 5,5658, Verovio 175,3747; BWV868 MuseScore 35,4049; nenhuma identidade PCM. MuseScore exportou um tick a menos em 12/12 notas nominais da calibração C0B (480 PPQ, 60/90/120/180 BPM); controles com staccato tiveram o mesmo comportamento. A compensação diagnóstica não é homologada para obras complexas. Não se presume verdade por maioria.

## Inventário de divergências
| ID | Caso | Observação | Hipótese / componente | Estado |
|---|---|---|---|---|
| DIV-001..004 | C Beethoven, Mozart, Chopin, Haydn | Recusa grace | Guarda explícita do conversor, duração ornamental pode ser implícita | Causa imediata verificada |
| DIV-005 | C Satie | Recusa andamento variável com repetição | Restrição algorítmica do conversor | Causa imediata verificada |
| DIV-006..008 | D02 D03 D04 | Recusa grace | Guarda do conversor | Causa imediata verificada |
| DIV-009 | D05 Schubert | Recusa cue | Guarda do conversor | Causa imediata verificada |
| DIV-010 | D06 Debussy | Duração ausente ou não positiva | Guarda duration; elemento exato ainda não localizado | Aberto |
| DIV-011 | C Bach BWV846, medidas 32–33 e demais eventos | 533 vs 535 Music21; sobreposição de alturas/canais | Ligaduras e extração MIDI; adjudicação de vozes incompleta | Aberto |
| DIV-012 | C Bach BWV846 | 21 eventos não associados a 5 ms Verovio; 0 exatos MuseScore | Interpretação e quantização possíveis, não comprovadas individualmente | Aberto |
| DIV-013 | D Bach BWV868 | 417 vs 416/419/421 ataques | Adjudicação na fonte pendente | Aberto |
| DIV-014 | C0/C0B | Um tick de encurtamento MuseScore | Comportamento de exportação confirmado em controles | Parcialmente resolvido |
| DIV-015 | C/D | Sobreposição e note-off sem par | Extração MIDI ambígua, origem não adjudicada | Aberto |

As localizações completas, expectativas independentes nota a nota e atribuições causais não estão disponíveis para todos os eventos; este inventário agrupa ocorrências e não satisfaz integralmente a seção 10.

## Limitações e desvios do protocolo
- Classificação prévia do domínio comum foi detalhada em B, não integralmente em C/D; recusas mantidas como INCONCLUSIVE, não reclassificadas retroativamente.
- E2/E4/E6 avaliam projeções, não todas as propriedades normativas. Métrica tonal, notação gráfica, relações e modificadores não têm cobertura integral.
- E7 carece de adjudicação completa contra fonte independente. D foi reservado dos ensaios conhecidos, sem auditoria externa; ASAP usado apenas em partituras XML pianísticas, não MIDI de referência do corpus nem performances.
- E8 normaliza timbre/velocidade; sobreposições na mesma altura/canal podem confluir. C0 usou comparação PCM com padding; C/D também registram igualdade estrita e comprimentos separados. Tolerância zero numérica não substitui o contador racional exato. SNR não registrado; tempo/memória e eficiência de tamanho não consolidados.
- Dependências Python fixadas; pacotes apt não integralmente fixados. Registros permanentes são extrações de logs; artefatos CI temporários não equivalem a arquivo integral permanente. D não redistribui partituras nem sequências completas por opção de licenciamento.
- Protocolo original continua com rótulo histórico de proposta; aprovação do usuário ocorreu na conversa. C0B foi investigação complementar pré-registrada, sem alteração do critério anterior.

## Conclusão e encerramento
A fase de execução dos grupos A–D está encerrada. A campanha constitui linha de base parcial, não homologação geral. A investigação de divergências (passo 10) permanece incompleta e a revisão independente (passo 12) não ocorreu. Não é metodologicamente correto declarar a campanha integralmente concluída. Este relatório é submetido para revisão; melhorias futuras devem usar nova revisão e nova campanha, preservando os resultados anteriores.

## Referências
[W3C MusicXML test suite](https://github.com/w3c-cg/musicxmlTestSuite), [ASAP](https://github.com/fosfrancesco/asap-dataset/tree/afc815c75c42e83a79c03feb6da8a35e77d4c6b8) (Foscarin et al., ISMIR 2020, pp. 534–541), [mir_eval](https://mir-eval.readthedocs.io/stable/api/transcription.html). Ver manifestos por rodada para hashes e fontes.
