# Scripton Core — coleção algorítmica independente de linguagem

Primeira edição de trabalho. Fonte normativa única: [Scripton v0.1-alpha fixado em aa34e36](https://github.com/phennyxz/scripton/blob/aa34e36369906bcaa0641ba5c9d371bfec6834f5/README.md). Core descreve procedimentos, não redefine a linguagem. Nenhuma implementação JS, Python ou outra é autoridade normativa. Uma implementação de exemplo poderá receber o nome scripton.js.

## Módulos

| Objeto | Responsabilidade |
|---|---|
| [CORE-01](algorithms/CORE-01-lexico.md) | Reconhecimento léxico |
| [CORE-02](algorithms/CORE-02-sintaxe.md) | Construção da árvore sintática |
| [CORE-03](algorithms/CORE-03-declaracoes.md) | Coleta e resolução de declarações |
| [CORE-04](algorithms/CORE-04-referencias.md) | Resolução de referências e dependências |
| [CORE-05](algorithms/CORE-05-heranca.md) | Distribuição de atributos |
| [CORE-06](algorithms/CORE-06-modificadores.md) | Resolução dos modificadores |
| [CORE-07](algorithms/CORE-07-tempo.md) | Resolução temporal e posicional |
| [CORE-08](algorithms/CORE-08-explicitacao.md) | Explicitação estrutural |
| [CORE-09](algorithms/CORE-09-normalizacao-multiplicativa.md) | Normalização multiplicativa |
| [CORE-10](algorithms/CORE-10-normalizacao-divisiva.md) | Normalização divisiva condicionada |
| [CORE-11](algorithms/CORE-11-adensamento.md) | Adensamento verificável |
| [CORE-12](algorithms/CORE-12-equivalencia.md) | Comparação semântica |

## Orquestração

```mermaid
flowchart TD
 A[Fonte] --> B[01 Léxico]
 B --> C[02 Sintaxe]
 C --> D[03 Declarações]
 D --> E[04 Referências]
 E --> F[05 Herança]
 E --> G[06 Modificadores]
 F --> H[07 Tempo]
 G --> H
 H --> I[08 Explicitação]
 H --> J[09 Normalização multiplicativa]
 H --> K[10 Normalização divisiva condicionada]
 I --> L[11 Adensamento]
 H --> M[12 Comparação semântica]
 J --> M
 K --> M
 L --> M
```

Os módulos são objetos funcionais independentes com contratos explícitos. A orquestração é exemplo de dependências, não obrigação de arquitetura de classes ou de execução linear. O resolvedor pode percorrer uma árvore uma única vez desde que conserve as responsabilidades e resultados observáveis. CORE-08 a 11 chamam o verificador CORE-12; CORE-12 utiliza resolução básica, não chama transformações, evitando dependência circular.

Leia [contratos comuns](contracts.md), [exemplo manual integrado](manual-example.md) e [inventário inicial de verificação](conformance.md).

## Estado

A coleção é um primeiro conjunto de algoritmos de referência. Léxico e sintaxe dependem da prosa e da gramática preliminar; casos de interpretação não decididos permanecem diagnósticos explícitos. Não se afirma homologação completa, algoritmo ótimo de adensamento ou equivalência universal. Nenhuma execução acústica pertence ao Core.
