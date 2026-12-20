# CORE-08 — Explicitação estrutural

Estado: primeira versão algorítmica, sujeita a revisão de conformidade; derivada da [especificação fixada](https://github.com/phennyxz/scripton/blob/aa34e36369906bcaa0641ba5c9d371bfec6834f5/README.md). Não constitui gramática concorrente.

## Contrato

- Entrada: Árvore autoral e resolução CORE-03 a 07.
- Saída: Scripton explícito e mapa de origem.
- Invariante: Materializar atributos sem alterar relações, escopos ou ordem.
- Dependências e convenções: [contratos comuns](../contracts.md).

## Pseudocódigo

```text
EXPLICITAR(nó):
  se evento:
    escrever sinal efetivo e magnitude inteira
    se pausa: escrever p
    senão: escrever cada grupo tonal seguido de oitava efetiva
  se bloco:
    escrever delimitador original e filhos explicitados
    remover atributos herdáveis somente se todos seus usos foram materializados
  se referência:
    expandir alvo no contexto da ocorrência se a substituição for comprovadamente segura
    senão preservar referência e declaração necessária
  se repetição: preservar operador ou expandir somente se conservar ocorrências e relações
  preservar qualificadores I/X/T/U de escopo e supressões no objeto correspondente
  preservar declarações necessárias; serializar figura racional reduzida
  reprocessar texto e verificar CORE-12; se não comprovado, conservar fonte/estrutura
  retornar texto, proveniência e eventuais limitações
```

## Fluxograma lógico

```mermaid
flowchart TD
 A[Entrada] --> B[Materializar atributos]
 B --> C[Preservar escopos e estrutura]
 C --> D[Reprocessar candidato]
 D --> E{Equivalência comprovada?}
 E -->|Sim| F[Retornar resultado]
 E -->|Não| G[Preservar fonte e reportar limitação]
```

O pseudocódigo detalha a recursão e os diagnósticos; o diagrama resume o fluxo principal.

## Execução manual

BPM120;4R-1;ts(4(e f 8(d a))4) → BPM120;4R-1;ts(-4e4 -4f4 (-8d4 -8a4)). Agrupamento pode ser simplificado somente com equivalência comprovada.

## Critérios de conformidade

Não distribuir automaticamente técnica relacional para notas; não trocar {} por (); não descartar S se ainda necessário.

## Extensão U/u

Aplicar a designação instrumental opcional da [especificação vigente](../../README.md#designação-instrumental-opcional--uu). Preservar seleção, ausência e supressão sem modificar alturas, tempos ou relações; metadados externos não são obrigatórios. Conservar U/u no contrato pertinente.

## Revisão de contexto local — 19/12/2026

Preservar cada prefixo K/k local contíguo ao delimitador do objeto, inclusive expansão de S ou repetição. Conservar o contexto efetivo e a ausência global; jamais elevar prefixo local a declaração global.
