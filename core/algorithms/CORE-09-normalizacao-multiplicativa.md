# CORE-09 — Normalização multiplicativa

Estado: primeira versão algorítmica, sujeita a revisão de conformidade; derivada da [especificação fixada](https://github.com/phennyxz/scripton/blob/aa34e36369906bcaa0641ba5c9d371bfec6834f5/README.md). Não constitui gramática concorrente.

## Contrato

- Entrada: Valores temporais exatos positivos finitos e árvore resolvida.
- Saída: MDUM, UPM normalizada e magnitudes inteiras positivas.
- Invariante: Preservar BPM, figura, métrica e estrutura musical.
- Dependências e convenções: [contratos comuns](../contracts.md).

## Pseudocódigo

```text
NORMALIZAR_M(valores, ambiente, árvore):
  V ← durações e posições positivas que devem ser preservadas, incluindo total
  se alinhamento métrico solicitado e B disponível: incluir 60/B
  se V vazio ou valor necessário indeterminado: retornar limitação
  reduzir cada v = p/q
  L ← MMC dos q
  G ← MDC dos inteiros p × L/q
  u ← G/L
  Pnovo ← 60/u
  se B existe: rnovo ← Pnovo/B; sinal global ← +
  para cada evento: m ← duração/u; exigir inteiro positivo
  reconstruir árvore preservando relações; materializar +m e oitavas
  preservar B se existente; não inventar B ou R se ausente
  reprocessar e verificar CORE-12
  retornar u, Pnovo, texto
```

## Fluxograma lógico

```mermaid
flowchart TD
 A[Entrada] --> B[Reunir valores positivos]
 B --> C[Calcular MMC e MDC]
 C --> D[Converter para magnitudes]
 D --> E{Conversão exata?}
 E -->|Sim| F[Retornar resultado]
 E -->|Não| G[Preservar fonte e reportar limitação]
```

O pseudocódigo detalha a recursão e os diagnósticos; o diagrama resume o fluxo principal.

## Execução manual

Durações 1/8,1/8,1/16,1/16 → MDUM=1/16 s; P=960; BPM120 preservado, R8; magnitudes 2,2,1,1.

## Critérios de conformidade

Zeros não entram no MDC; grade mais fina é válida, porém não é a maior unidade comum; não arredondar.

## Revisão de contexto local — 19/12/2026

Manter figura e cada contexto local K/k na normalização multiplicativa; a alteração da razão não muda a duração métrica calculada quando B e figura são preservados.
