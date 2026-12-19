# SCRIPTON-EVO-001 — Requisitos propostos para próxima campanha

Estado: proposta de desenvolvimento separada da revisão experimental congelada. Não altera a gramática por pressuposição nem reclassifica resultados anteriores.

## Importação musical
- R01: reconhecer grace, preservar técnica em T (ornamento genérico quando subtipo indeterminado; não deduzir apojatura/acciaccatura somente de slash). I/X permanecem qualificadores independentes.
- R02: resolver duração explícita fornecida por atributos MusicXML steal-time-previous, steal-time-following, make-time segundo sua semântica; conflitos, limites e unidades devem ser verificados.
- R03: perfil opcional e nomeado para duração implícita: média racional das durações nominais adjacentes da mesma voz, multiplicada por fração configurável; proposta inicial 1/8, limite de metade da nota doadora, retirada da posterior por padrão. Para grupos de ornamentos, repartir um orçamento total, não aplicar a média isoladamente a cada nota. Na ausência de vizinho, política explícita ou diagnóstico. Sem inferência silenciosa. Perfil estrito continua disponível.
- R04: registrar fonte, localização, atributos, duração nominal, duração realizada, doador, fórmula, parâmetros, hipóteses e perda de informação. Preservar soma temporal quando houver empréstimo; make-time pode aumentar duração.
- R05: cue: distinguir indicação gráfica de evento sonoro, preservar avanço da voz quando aplicável, registrar metadado e não sintetizar automaticamente.
- R06: expansão de repetições e mapa de andamento em ordem executada, com estado restaurado ou herdado conforme fonte; testes independentes de mudanças nos limites e finais alternativos.
- R07: localizar causa de duração não positiva em Debussy antes de definir correção; não admitir duração zero indiscriminadamente.

## Interpretador e execução
- R08: técnicas T preservam identidade e incidência; duração já explicitada é autoridade temporal. Não reaplicar automaticamente encurtamento ornamental. Separar perfil acústico de estrutura normativa.
- R09: técnicas não implementadas permanecem identificáveis, com diagnóstico quando solicitada execução específica. Não prometer síntese por mera declaração T.
- R10: validar a sintaxe concreta de T na revisão implementada antes de publicar exemplos normativos. Não alterar o Core sem evidência de necessidade.

## Medição e verificação
- R11: adjudicação das divergências C/D na fonte, localização precisa por medida/voz, arquivos permitidos e hashes; não usar maioria como oráculo.
- R12: extração MIDI com diagnósticos de sobreposição e note-off órfão; preservar canais/trilhas quando adequado, detectar colisões após quantização, identidade PCM estrita, zero racional, registrar SNR e cobertura.
- R13: controles analíticos prévios de grace explícito/implícito, múltiplos ornamentos, limites de doação, início/fim de voz, acordes, simultaneidades, cue, repetição com tempo, técnica declarada sem dupla realização. Critérios racionais, preservação temporal e diagnósticos.
- R14: nova revisão congelada, repetir 39 casos anteriores como regressão e usar novo corpus reservado; D anterior deixa de ser inédito. Separar resultados da nova campanha.

## Decisões abertas
A fração 1/8, limite 1/2, doador posterior e repartição do grupo são hipóteses de perfil, não convenções musicais universais nem requisitos normativos aprovados. A política final deverá ser validada com músicos, fontes e controles. Nenhuma implementação é alegada neste documento.
