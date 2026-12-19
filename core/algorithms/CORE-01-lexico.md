# CORE-01 — Reconhecimento léxico

Estado: primeira versão algorítmica, sujeita a revisão de conformidade; derivada da [especificação fixada](https://github.com/phennyxz/scripton/blob/aa34e36369906bcaa0641ba5c9d371bfec6834f5/README.md). Não constitui gramática concorrente.

## Contrato

- Entrada: Fonte, contexto léxico, catálogo vigente.
- Saída: Tokens com intervalo de origem, fronteiras e alternativas contextuais.
- Invariante: Preservar caixa e contiguidade; não remover espaços antes de reconhecer fronteiras.
- Dependências e convenções: [contratos comuns](../contracts.md).

## Pseudocódigo

```text
LEXER(fonte):
  cursor ← 0
  enquanto cursor < comprimento:
    se branco: emitir BRANCO com intervalo; avançar
    senão se delimitador: emitir símbolo e avançar
    senão se dígito: consumir sequência máxima de dígitos; emitir INTEIRO
    senão se letra: emitir letra preservando caixa
    senão se símbolo conhecido: emitir símbolo e avançar
    senão: emitir token bruto para validação contextual
  emitir FIM
  retornar tokens sem descartar caracteres

RECONHECER(tokens, contexto):
  agrupar letras/inteiros contíguos segundo a produção aplicável
  em cabeçalho, distinguir fração da figura e racional após R
  em evento, distinguir sinal frontal e sinal posterior de oitava
  em seletor t, cada letra é um átomo; dígitos máximos são um índice
  em descritor, preservar texto e limites de agrupamento
  se mais de uma leitura normativa incompatível permanecer:
    retornar diagnóstico de ambiguidade com intervalo
  retornar reconhecimento contextual
```

## Fluxograma lógico

```mermaid
flowchart TD
 A[Entrada] --> B[Ler caractere]
 B --> C[Classificar no contexto]
 C --> D[Emitir token e intervalo]
 D --> E{Fim da fonte?}
 E -->|Não| B
 E -->|Sim| F[Retornar resultado e diagnósticos]
```

O pseudocódigo detalha a recursão e os diagnósticos; o diagrama resume o fluxo principal.

## Execução manual

4(e8d)4 → bloco, magnitude 4, acorde E8 e D4 por herança; 4(e 8d)4 → dois eventos. t12v → índice 12 e letra v. -4c-1 distingue sinais.

## Critérios de conformidade

Não transformar e8d em duas notas; não aceitar ponto de aumento no prefixo de R; não remover texto bruto válido de descritores.

## Revisão de contexto local — 19/12/2026

Reconhecer K/k completo contíguo a `(`, `[` ou `{` como prefixo local; forma global separada por espaço, terminador ou fim da fonte. Não consumir o objeto local durante a coleta global.
