# Experimento MusicXML — Minueto em Sol

Entrada de teste fornecida pelo autor: Minueto em Sol maior (Christian Petzold, BWV Anh. 114, indicação de domínio público na fonte, transcrição PianoXML). O arquivo original não é redistribuído neste commit. A fonte tem 32 compassos escritos e duas seções repetidas, com 64 compassos executados. O modo não estava indicado no elemento key; a execução usou `--assume-mode major`, em conformidade com a identificação da obra.

| Resultado | Conversão histórica | Novo explícito | Adensado |
|---|---:|---:|---:|
| Caracteres de fonte (incluindo formatação) | 5195 | 2312 | 1040 |
| Alturas individuais | 408 | 408 | 408 |
| Duração nominal exata | 640/7 s | 640/7 s | 640/7 s |
| Indicações staccato materializadas | não traduzidas | 24 | 24 |
| K/k e figura | não traduzidos | Sol maior, 3/4, semínima | preservados |
| Designação instrumental | não traduzida | Piano | preservada |

Comparação do multiconjunto (tom, início, duração) com a conversão histórica: coincidência exata. Comparação do resultado explícito e adensado com o relatório de extração, incluindo K/k, U/u e staccato: coincidência exata. Comparação pelo motor explícito → adensado: equivalent, perfil nominal-observable, scopeProof not universal. O candidato utiliza ^2 nas duas seções, além de repetições de ataques menores e heranças.

Limites: não houve verificação de áudio, partitura gráfica ou fidelidade integral a slurs e dinâmica. Não se prova conformidade universal. A saída explícita preserva organização por parte, pauta e voz em cada compasso; a continuidade da identidade de voz é mantida no relatório, não inferida a partir dos caminhos de ramo. As contagens incluem as quebras de linha/ espaços respectivos e não são um benchmark universal de compressão.
