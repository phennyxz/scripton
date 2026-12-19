# CORE-03 — Coleta e resolução de declarações

Estado: primeira versão algorítmica, sujeita a revisão de conformidade; derivada da [especificação fixada](https://github.com/phennyxz/scripton/blob/aa34e36369906bcaa0641ba5c9d371bfec6834f5/README.md). Não constitui gramática concorrente.

## Contrato

- Entrada: Documento CORE-02.
- Saída: Ambiente global imutável: B, P, r, domínio, figura, métrica e listas.
- Invariante: Independência posicional; nenhum último valor prevalece implicitamente.
- Dependências e convenções: [contratos comuns](../contracts.md).

## Pseudocódigo

```text
DECLARACOES(documento):
  para cada declaração externa:
    interpretar valor por família; reduzir racionais exatamente
    se família já existe e valor semanticamente diverge: ERRO conflito
    senão registrar valor e origem
  B ← BPM ou AUSENTE; P ← UPM ou AUSENTE
  r ← magnitude de R ou AUSENTE
  se R existe: domínio ← sinal de R
    se B e P existem: exigir P = B × r
    senão se B existe: P ← B × r
    senão se P existe: B ← P / r
  senão se B e P existem: r ← P/B; domínio ← INDETERMINADO
  senão se somente B: domínio ← NEGATIVO
  senão se somente P: domínio ← POSITIVO
  senão: domínio ← INDETERMINADO
  figura ← n/d; inteiro d abrevia 1/d; sem prefixo: AUSENTE
  se métrica e figura: pulsações ← (N/d_metrico)/figura
  se também B: duração de compasso ← pulsações × 60/B
  retornar ambiente, sem inventar valores ausentes
```

## Fluxograma lógico

```mermaid
flowchart TD
 A[Entrada] --> B[Coletar declarações]
 B --> C[Reduzir e conferir valores]
 C --> D[Resolver referências físicas]
 D --> E{Conflito?}
 E -->|Sim| F[Diagnóstico contextual]
 E -->|Não| G[Retornar resultado]
```

O pseudocódigo detalha a recursão e os diagnósticos; o diagrama resume o fluxo principal.

## Execução manual

BPM120;3/8R-12;K6c8 → P=1440, domínio −, figura=3/8, 2 pulsações, compasso=1 s. BPM120 UPM480 sem R → r=4, sinal indeterminado.

## Critérios de conformidade

Zero e referências físicas negativas são inválidos; R isolado não determina duração física; forma 4.R é inválida.

## Revisão de contexto local — 19/12/2026

Coletar somente K/k global; não tratar prefixos locais como redefinições. Inicializar o contexto métrico/tonal global, ou AUSENTE. Calcular o comprimento de compasso por contexto efetivo conforme CORE-07.
