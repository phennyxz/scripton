# CORE-12 — Comparação semântica

Estado: primeira versão algorítmica, sujeita a revisão de conformidade; derivada da [especificação fixada](https://github.com/phennyxz/scripton/blob/aa7f5942d8aad83bec33ef5a0a28406b267f0b36/README.md). Não constitui gramática concorrente.

## Contrato

- Entrada: Duas fontes, resultados resolvidos, perfil de comparação.
- Saída: EQUIVALENTE, DIFERENTE ou INDETERMINADO; evidências.
- Invariante: Igualdade temporal isolada não prova equivalência musical.
- Dependências e convenções: [contratos comuns](../contracts.md).

## Pseudocódigo

```text
COMPARAR(A,B,perfil):
  resolver ambas pelas mesmas regras e versão normativa
  se fonte inválida: retornar diagnóstico, não equivalência
  comparar propriedades determináveis pertinentes ao perfil:
    alturas e multiplicidade conhecida; pausas; origens e durações exatas
    sucessões, simultaneidade, ocorrências e relações dirigidas
    qualificações, parâmetros, designações U, escopos e supressões pertinentes
    BPM, figura e métrica quando exigida conservação desses metadados
  se diferença comprovada: retornar DIFERENTE com contraexemplo
  se propriedade necessária indeterminada ou transformação não demonstrada:
    retornar INDETERMINADO com motivo
  se todas as propriedades pertinentes preservadas: retornar EQUIVALENTE
  não confundir equivalência com identidade textual, de árvore ou acústica
```

## Fluxograma lógico

```mermaid
flowchart TD
 A[Entrada] --> B[Resolver ambas as fontes]
 B --> C[Comparar propriedades]
 C --> D[Classificar evidências]
 D --> E{Diferença comprovada?}
 E -->|Sim| F[Diferente]
 E -->|Não| G{Propriedades necessárias decididas e preservadas?}
 G -->|Sim| H[Equivalente]
 G -->|Não| I[Indeterminado]
```

O pseudocódigo detalha a recursão e os diagnósticos; o diagrama resume o fluxo principal.

## Execução manual

BPM120;4R-1;4e4 8d4 e BPM120;4R8;2e4 1d4 → equivalentes no nominal. 4c4 e 1c4^4 em R4 → diferentes em ocorrências.

## Critérios de conformidade

Não declarar equivalência de relações por comparação de listas achatadas; preservar proveniência separadamente.

## Extensão U/u

Aplicar a designação instrumental opcional da [especificação vigente](../../README.md#designação-instrumental-opcional--uu). Preservar seleção, ausência e supressão sem modificar alturas, tempos ou relações; metadados externos não são obrigatórios. Conservar U/u no contrato pertinente.
