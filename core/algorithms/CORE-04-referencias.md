# CORE-04 — Resolução de referências e dependências

Estado: primeira versão algorítmica, sujeita a revisão de conformidade; derivada da [especificação fixada](https://github.com/phennyxz/scripton/blob/aa7f5942d8aad83bec33ef5a0a28406b267f0b36/README.md). Não constitui gramática concorrente.

## Contrato

- Entrada: Árvore e ambiente CORE-03.
- Saída: Referências vinculadas, grafo acíclico de S, identidade e proveniência.
- Invariante: Referências antecipadas válidas; S depende do contexto de invocação.
- Dependências e convenções: [contratos comuns](../contracts.md).

## Pseudocódigo

```text
VINCULAR(documento, ambiente):
  para cada nó de referência S: exigir 1 ≤ índice ≤ tamanho(S)
  construir grafo S com arestas para referências de cada item
  para cada item S: VISITAR(item)
  vincular seletores I/X/T/U pela família:
    alfabético → catálogo oficial I/X/T; U não tem catálogo
    inteiro positivo → item autoral correspondente
    zero → supressão
    I/X/U implícito → 1 somente se lista tem exatamente um item
    ixN → iN e xN; ix implícito exige ambas unitárias
  manter nó de referência e identificador do alvo
  retornar vínculos

VISITAR(item):
  se estado = ATIVO: ERRO ciclo com caminho
  se estado = CONCLUÍDO: retornar
  estado ← ATIVO
  para cada dependência: VISITAR(dependência)
  estado ← CONCLUÍDO
```

## Fluxograma lógico

```mermaid
flowchart TD
 A[Entrada] --> B[Vincular índices]
 B --> C[Percorrer grafo de S]
 C --> D[Preservar contexto de uso]
 D --> E{Ciclo ou índice inválido?}
 E -->|Sim| F[Diagnóstico contextual]
 E -->|Não| G[Retornar resultado]
```

O pseudocódigo detalha a recursão e os diagnósticos; o diagrama resume o fluxo principal.

## Execução manual

s1 S(s2,4c4) BPM120 R4 → s1→s2→C4; S(s2,s1) é ciclo. T(vibrato(rate=5Hz,depth=20ct)) preserva parâmetros de t1.

## Critérios de conformidade

Não resolver temporalmente S antes da invocação; zero em S é inválido; índices não se confundem com catálogo.

## Extensão U/u

Aplicar a designação instrumental opcional da [especificação vigente](../../README.md#designação-instrumental-opcional--uu). Preservar seleção, ausência e supressão sem modificar alturas, tempos ou relações; metadados externos não são obrigatórios. Conservar U/u no contrato pertinente.
