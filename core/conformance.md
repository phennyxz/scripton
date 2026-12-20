# Inventário inicial de verificação

Casos manuais de expectativa, ainda não homologados por implementação independente. As entradas de exemplo de cada algoritmo são complementares ao corpus da especificação; não formam uma lista fechada de construções autorizadas.

| Caso | Módulos | Entrada e expectativa |
|---|---|---|
| C01 | 01–02 | 4(e8d)4 versus 4(e 8d)4: acorde versus sucessão |
| C02 | 03 | BPM120;3/8R-12;K6c8: figura 3/8 e compasso 1 s |
| C03 | 03 | BPM120 UPM480 sem R: magnitude 4 e domínio global indeterminado |
| C04 | 04 | S(s2,s1): ciclo inválido |
| C05 | 05 | -4c-1: domínio negativo e oitava absoluta −1 |
| C06 | 06 | ts(4c4 t0(4d4 tv(4e4)) 4f4): supressão e restauração |
| C07 | 07 | BPM120;4R-1;tS{4e4 4g4} 4a4: total 3/8, relação preservada |
| C08 | 08–09 | Exemplo manual integrado: equivalência nominal após expansão e normalização |
| C09 | 10 | BPM120;4R4;3c4: forma puramente divisiva impossível com BPM preservado |
| C10 | 11–12 | 1c4^4 não pode virar 4c4: ocorrências diferentes |
| C11 | 03 | 4.R4: prefixo de figura inválido; 3/8R4 válido |
| C12 | 07 | BPM120 R4 9007199254740993c-1: duração 9007199254740993/8 s ou diagnóstico de capacidade |

Casos U/u: executar o corpus da especificação, verificar conservação nas transformações e distinguir ausência, seleção e supressão. Metadados são opcionais.

Próximas verificações: execução manual cruzada por segundo leitor, comparação de implementações independentes, geração de árvores válidas recursivas, casos de fronteiras e seletores aglutinados, equivalência de relações agrupadas e testes de capacidade. Não alterar a especificação por falha de ferramenta. Uma alteração normativa exige conflito comprovado e exemplo mínimo.

### Novos casos de contexto local

- K/k aninhado: restauração imediata do superior; alturas e tempo idênticos.
- Contextos independentes no paralelo, aplicação em S e repetição; pausas preservam métrica.
- Conflito global e descritor local incompleto: rejeitar.
- Expansão e normalização preservam contexto e instrumentação; diferença métrica ou tonal não é equivalência nominal observável.
- Suíte local de Scripton Core alpha.2: 17/17; Scripton.js alpha.3: 29/29. Não é homologação integral.

### Interoperabilidade alpha.4

- 31 testes da biblioteca JS e 7 testes de interoperabilidade com MusicXML sintético, com expectativas manuais de tempo, alturas, acordes, técnicas, métrica e instrumentação; 38/38 locais.
- Minueto: 408 notas e 640/7 s, 64 compassos executados, staccato em 24 ocorrências; comparação nominal histórica e verificador da extração aprovados. Adensamento 2312→1040 caracteres, comparação nominal-observável equivalente. Diagnósticos de ausência de modo/BPM, ties, casas e aninhamento permanecem explícitos. Não é homologação visual/acústica nem completa de MusicXML.
