# Contratos comuns

## Objetos abstratos

- Fonte: sequência de caracteres preservada, sem alteração de caixa, espaços ou pontuação.
- Token: categoria primitiva/contextual, texto, intervalo semiaberto de origem; alternativas contextuais podem ser conservadas até análise sintática.
- Documento: declarações externas, expressões em ordem, fonte, versão normativa.
- Nó: tipo (evento tonal, pausa, sucessão, paralelo, relação, referência, repetição), atributos explicitados, qualificadores, filhos/target, origem. Repetição pode ser nó envolvente ou atributo equivalente. Ausente é distinto de zero.
- Ambiente global: B, P, magnitude de R, domínio, figura racional, tonalidade/métrica e listas I/X/T/U/S; cada atributo tem origem e estado de resolução.
- Contexto local: domínio, magnitude, oitava, métrica e tonalidade efetivas (K/k), seleções I/X/U, qualificações T, estados de supressão; copiar por escopo ou usar estrutura persistente equivalente.
- Ocorrência: identidade do nó e caminho de invocação/repetição, alturas simbólicas, duração e origem nominais, contexto métrico/tonal efetivo, comprimento nominal de compasso quando dedutível, qualificações, designação instrumental opcional e proveniência.
- Relação: identidade do objeto relacional, estados ordenados e suas ocorrências, qualificações; ligações entre estados dedutíveis, sem inventar pareamento de vozes.
- Racional: par de inteiros (p,q), q positivo, reduzido por MDC; comparações por multiplicação cruzada, aritmética exata. Não impor tamanho máximo normativo.
- Diagnóstico: classe, módulo, intervalo, caminho e explicação; INVALIDO (violação normativa comprovada), INDETERMINADO (semântica ou dado necessário não determinado), CAPACIDADE (limitação de implementação), REALIZACAO (incompatibilidade ou lacuna do executor), e aviso informativo. Um dado obrigatório ausente pode constituir invalidade conforme a regra específica; não confundir lacuna normativa com falta autoral.

## Regras de composição

Cada módulo recebe seus argumentos explicitamente e retorna resultado mais diagnósticos; não depende de estado global oculto. Preservar resultados independentes quando possível. Não preencher indeterminações por valores arbitrários. As operações de resolução básica 01–07 podem ser reunidas em RESOLVER(fonte). Não há dependência de MIDI, DOM, WebAudio, linguagens de programação ou de estrutura de memória específica. Nomes de operações são ilustrativos.

## Dependências

01 → 02 → 03 → 04; 05/06 usam 04 e contextos da árvore; 07 usa atributos efetivos de 05 e 06. 08/09/10/11 usam 07 e verificação 12. 12 usa 01–07. Os módulos não exigem materialização ilimitada de ocorrências; limites físicos devem ser diagnosticados sem perda silenciosa.

## Ambiguidades e revisão

A especificação vigente prevalece. A EBNF é preliminar; em caso de conflito com a prosa, aplicar a regra explicitamente consolidada. Se não houver decisão suficiente, registrar exemplo mínimo e propriedade afetada. Não criar regra musical por decisão de implementação. A escolha de custo textual, estruturas de dados, formato de diagnóstico e estratégia de busca de adensamento é algorítmica, não norma musical.
