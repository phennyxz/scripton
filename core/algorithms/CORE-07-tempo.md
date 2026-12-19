# CORE-07 — Resolução temporal e posicional

Estado: primeira versão algorítmica, sujeita a revisão de conformidade; derivada da [especificação fixada](https://github.com/phennyxz/scripton/blob/aa34e36369906bcaa0641ba5c9d371bfec6834f5/README.md). Não constitui gramática concorrente.

## Contrato

- Entrada: Árvore de ocorrências CORE-05/06, B e P.
- Saída: Duração de cada objeto, origem nominal, término, relações e ocorrências.
- Invariante: Aritmética racional exata; transição não acrescenta tempo.
- Dependências e convenções: [contratos comuns](../contracts.md).

## Pseudocódigo

```text
DURACAO(nó):
  se evento ou pausa:
    se domínio +: exigir P; retornar 60 × magnitude / P
    se domínio −: exigir B; retornar 60 / (B × magnitude)
  se sucessão ou relação: retornar soma de DURACAO(filho)
  se paralelo: retornar máximo de DURACAO(filho)
  se repetição: retornar N × DURACAO(base)
  se referência: retornar DURACAO(alvo contextualizado)

POSICIONAR(nó, origem):
  registrar origem e duração calculada
  se sucessão ou relação:
    cursor ← origem
    para filho em ordem: POSICIONAR(filho,cursor); cursor += DURACAO(filho)
    se relação: preservar estados ordenados e relações dedutíveis
  se paralelo: para filho: POSICIONAR(filho,origem)
  se repetição: para j de 0 até N−1: POSICIONAR(base,origem+j×DURACAO(base))
  se referência: POSICIONAR(alvo contextualizado,origem)
  retornar objeto com término = origem + duração
```

## Fluxograma lógico

```mermaid
flowchart TD
 A[Entrada] --> B[Calcular duração recursiva]
 B --> C[Distribuir posições]
 C --> D[Registrar relações]
 D --> E{Referência física ausente?}
 E -->|Sim| F[Diagnóstico contextual]
 E -->|Não| G[Retornar resultado]
```

O pseudocódigo detalha a recursão e os diagnósticos; o diagrama resume o fluxo principal.

## Execução manual

BPM120;4R-1;tS{4e4 4g4} 4a4 → 0, 1/8, 1/4 s; total 3/8 s. {[4c4 8e4] 4g4} → 1/4 s.

## Critérios de conformidade

Posição nominal não é ataque acústico; não inventar frequência em Hz ou curva; expansão de repetições pode ser simbólica, sem truncamento.

## Extensão U/u

Aplicar a designação instrumental opcional da [especificação vigente](../../README.md#designação-instrumental-opcional--uu). Preservar seleção, ausência e supressão sem modificar alturas, tempos ou relações; metadados externos não são obrigatórios. Emitir designação efetiva nas ocorrências tonais e objetos relacionais; pausas não acionam instrumento.

## Revisão de contexto local — 19/12/2026

Emitir K/k efetivo (`key`) e comprimento de compasso (`measure`) por ocorrência, inclusive pausas, e relação. Quando K/k, figura v e B disponíveis, measure=(N/d)/v × 60/B em segundos racionais; caso contrário AUSENTE. Não inferir origem de barra nem preencher compassos. K/k não altera eventos nominais.
