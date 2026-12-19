# CORE-02 — Construção da árvore sintática

Estado: primeira versão algorítmica, sujeita a revisão de conformidade; derivada da [especificação fixada](https://github.com/phennyxz/scripton/blob/aa34e36369906bcaa0641ba5c9d371bfec6834f5/README.md). Não constitui gramática concorrente.

## Contrato

- Entrada: Tokens CORE-01, produções e prosa normativas.
- Saída: Documento com declarações e árvores de expressões; intervalos de fonte.
- Invariante: A árvore preserva tipos de delimitador, repetição, escopo, atributos ausentes e valores explícitos.
- Dependências e convenções: [contratos comuns](../contracts.md).

## Pseudocódigo

```text
PARSE_DOCUMENTO(tokens):
  enquanto não FIM:
    consumir separação externa válida
    se reconhecer declaração global inequívoca: anexar declaração
    senão: anexar PARSE_EXPRESSAO(contexto externo)
  validar consumo integral e presença de composição
  retornar documento

PARSE_EXPRESSAO(contexto):
  reconhecer prefixos I/X/T/U conforme suas produções e escopos
  reconhecer temporizador e/ou sinal local conforme contexto
  se abre delimitador: ler filhos recursivamente até fecho correspondente
    classificar () como sucessão, [] como paralelo, {} como relação
    reconhecer oitava posterior onde aplicável
  senão se referência S: reconhecer índice
  senão: reconhecer pausa ou grupos cromáticos máximos com oitavas
  reconhecer repetição ^N quando contígua
  validar fronteira antes do próximo irmão
  retornar nó com atributos explícitos, filhos e origem

PARSE_LISTA(família):
  exigir parênteses externos
  dividir por vírgula somente na profundidade externa da lista
  para cada item: usar expressão/lista musical em S; descritor em I/X/U;
    identidade e parâmetros em T
  rejeitar itens vazios e fechamento incompatível
```

## Fluxograma lógico

```mermaid
flowchart TD
 A[Entrada] --> B[Reconhecer elemento]
 B --> C[Ler filhos recursivos]
 C --> D[Validar fechamento e fronteira]
 D --> E{Fim do documento?}
 E -->|Não| B
 E -->|Sim| F[Retornar resultado e diagnósticos]
```

O pseudocódigo detalha a recursão e os diagnósticos; o diagrama resume o fluxo principal.

## Execução manual

S(4(e f)4 8(d a)4,4c5) tem dois itens, o primeiro com dois blocos. tS{4e4 4g4}^2 preserva relação e repetição.

## Critérios de conformidade

Não tratar EBNF preliminar como gramática completa; consultar prosa. Se duas regras não decidirem a leitura, preservar fonte e emitir lacuna, não escolher arbitrariamente.

## Extensão U/u

Aplicar a designação instrumental opcional da [especificação vigente](../../README.md#designação-instrumental-opcional--uu). Preservar seleção, ausência e supressão sem modificar alturas, tempos ou relações; metadados externos não são obrigatórios. Conservar U/u no contrato pertinente.

## Revisão de contexto local — 19/12/2026

Associar o descritor K/k local ao nó delimitado (campo `key`), preservando o tipo do delimitador. Uma declaração K/k isolada dentro de bloco não é válida.
