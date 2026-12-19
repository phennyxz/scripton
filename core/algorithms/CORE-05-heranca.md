# CORE-05 — Distribuição de atributos

Estado: primeira versão algorítmica, sujeita a revisão de conformidade; derivada da [especificação fixada](https://github.com/phennyxz/scripton/blob/aa34e36369906bcaa0641ba5c9d371bfec6834f5/README.md). Não constitui gramática concorrente.

## Contrato

- Entrada: Árvore vinculada e ambiente global.
- Saída: Ocorrências com magnitude, domínio e grupos de altura resolvidos.
- Invariante: Cada atributo tem herança independente; contexto restaurado ao sair.
- Dependências e convenções: [contratos comuns](../contracts.md).

## Pseudocódigo

```text
HERDAR(nó, contexto, caminho):
  local ← cópia do contexto
  para atributo em [magnitude, domínio, oitava]:
    se nó explicita atributo: local[atributo] ← valor do nó
  se referência S: percorrer alvo no contexto local, com caminho de invocação
  se bloco: percorrer filhos no mesmo contexto local inicial
  se repetição: conservar N e contexto da base; identificar ocorrências
  se evento:
    exigir magnitude inteira positiva e domínio determinável
    para grupo tonal: oitava efetiva ← oitava explícita senão local.oitava
    exigir oitava inteira absoluta para cada grupo
    se pausa: não atribuir altura; diagnosticar oitava explícita da pausa
    retornar evento com atributos e origem de cada valor
  retornar nó e filhos resolvidos; não alterar contexto do chamador
```

## Fluxograma lógico

```mermaid
flowchart TD
 A[Entrada] --> B[Copiar contexto]
 B --> C[Aplicar atributos explícitos]
 C --> D[Percorrer filhos ou alvo]
 D --> E{Atributo obrigatório ausente?}
 E -->|Sim| F[Diagnóstico contextual]
 E -->|Não| G[Retornar resultado]
```

O pseudocódigo detalha a recursão e os diagnósticos; o diagrama resume o fluxo principal.

## Execução manual

BPM120 R1 4(c -(d e) f)4 → +4c4, -4d4, -4e4, +4f4. 4(ceg-1ce0 d)4 → acorde C−1 E−1 G−1 C0 E0; D4.

## Critérios de conformidade

Sem oitava suficiente não inventar; não herdar oitava de um irmão; sinais são absolutos.

## Revisão de contexto local — 19/12/2026

O contexto carrega K/k efetivo, inicialmente global ou AUSENTE; se o nó tiver descritor local, substituí-lo em sua cópia de contexto. Propagar inclusive a pausas, relações, S e iterações, restaurando imediatamente o superior. A aplicação não modifica domínio, magnitude, oitava ou tons.
