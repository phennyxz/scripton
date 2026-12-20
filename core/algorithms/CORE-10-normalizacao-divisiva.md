# CORE-10 — Normalização divisiva condicionada

Estado: primeira versão algorítmica, sujeita a revisão de conformidade; derivada da [especificação fixada](https://github.com/phennyxz/scripton/blob/aa34e36369906bcaa0641ba5c9d371bfec6834f5/README.md). Não constitui gramática concorrente.

## Contrato

- Entrada: Árvore resolvida e BPM autoral determinado.
- Saída: Representação divisiva integral quando possível; relatório de impossibilidade.
- Invariante: Preservar pulsação e BPM; não alterar metadados para forçar resultado.
- Dependências e convenções: [contratos comuns](../contracts.md).

## Pseudocódigo

```text
NORMALIZAR_D(árvore, ambiente):
  se B ausente: retornar IMPOSSÍVEL sem referência divisiva autoral
  para cada evento ou pausa:
    se duração não determinada: retornar INDETERMINADO
    n ← 60/(B × duração)
    se n não é inteiro positivo: registrar ocorrência incompatível
  se há incompatíveis:
    retornar IMPOSSÍVEL para forma puramente divisiva com B preservado
    manter fonte ou oferecer forma mista sem alterar B
  reconstruir árvore com -n, oitavas e escopos preservados
  se R disponível/dedutível e necessário: conservar magnitude com sinal −
  conservar P se declarado e figura quando existente
  reprocessar e verificar CORE-12
  retornar forma divisiva
```

## Fluxograma lógico

```mermaid
flowchart TD
 A[Entrada] --> B[Preservar BPM]
 B --> C[Calcular divisores racionais]
 C --> D[Verificar todos inteiros]
 D --> E{Todos representáveis?}
 E -->|Sim| F[Retornar resultado]
 E -->|Não| G[Preservar fonte e reportar limitação]
```

O pseudocódigo detalha a recursão e os diagnósticos; o diagrama resume o fluxo principal.

## Execução manual

BPM120;4R8;2e4 1d4 → divisores 4 e 8. BPM120;4R4;3c4 dura 3/8 s: divisor 4/3, impossível como inteiro na mesma pulsação.

## Critérios de conformidade

Não prometer conversão divisiva universal; nenhuma alteração de BPM por conveniência; forma mista é alternativa, não forma puramente divisiva.

## Revisão de contexto local — 19/12/2026

Manter figura e os contextos locais K/k na normalização divisiva, quando aritmeticamente possível.
