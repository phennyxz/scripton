# CORE-06 — Resolução dos modificadores

Estado: primeira versão algorítmica, sujeita a revisão de conformidade; derivada da [especificação fixada](https://github.com/phennyxz/scripton/blob/aa34e36369906bcaa0641ba5c9d371bfec6834f5/README.md). Não constitui gramática concorrente.

## Contrato

- Entrada: Árvore vinculada, contexto de I/X/T/U e catálogo.
- Saída: Escopos, qualificações efetivas, supressões e relações preservados.
- Invariante: I/X/U substituem por família; T acumula; zero interrompe somente a própria família.
- Dependências e convenções: [contratos comuns](../contracts.md).

## Pseudocódigo

```text
MODIFICAR(nó, contexto):
  local ← cópia do contexto
  resolver seletores locais pelas ligações CORE-04
  para família I, X e U:
    se seletores locais contraditórios: ERRO
    se seleção positiva: substituir seleção efetiva
    se zero: marcar SUPRIMIDO
  para T:
    se zero e positivos no mesmo prefixo: LACUNA normativa
    se zero isolado: limpar técnicas herdadas e marcar SUPRIMIDO
    senão: acumular qualificações preservando origem e ordem
  registrar aplicações no objeto delimitado, não somente nas folhas
  se modificador exige objeto tonal e não existe: ERRO
  para cada filho/ocorrência de referência: MODIFICAR(filho, local)
  registrar relações estruturais sem deduzir pareamento de acordes
  retornar árvore qualificada; restaurar contexto exterior
```

## Fluxograma lógico

```mermaid
flowchart TD
 A[Entrada] --> B[Resolver seletores]
 B --> C[Substituir ou acumular]
 C --> D[Propagar contexto local]
 D --> E{Conflito ou lacuna?}
 E -->|Sim| F[Diagnóstico contextual]
 E -->|Não| G[Retornar resultado]
```

O pseudocódigo detalha a recursão e os diagnósticos; o diagrama resume o fluxo principal.

## Execução manual

ts(4c4 t0(4d4 tv(4e4)) 4f4) → staccato, supressão, vibrato, staccato. ix0 suprime I/X sem tocar T.

## Critérios de conformidade

Ausência ≠ supressão; não presumir compatibilidade instrumental, curva, precedência acústica ou regra de relações cruzando supressão.

## Extensão U/u

Aplicar a designação instrumental opcional da [especificação vigente](../../README.md#designação-instrumental-opcional--uu). Preservar seleção, ausência e supressão sem modificar alturas, tempos ou relações; metadados externos não são obrigatórios. Conservar U/u no contrato pertinente.

## Revisão de contexto local — 19/12/2026

Intenções autorais de condução temporal (accelerando, ritardando, rallentando, rubato, a tempo) são qualificações I/i; não alteram os valores nominais nem definem uma curva ou política de sincronização. Alterações objetivas locais de BPM/UPM/R ainda não estão especificadas.
