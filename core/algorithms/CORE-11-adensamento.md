# CORE-11 — Adensamento verificável

Estado: primeira versão algorítmica, sujeita a revisão de conformidade; derivada da [especificação fixada](https://github.com/phennyxz/scripton/blob/aa34e36369906bcaa0641ba5c9d371bfec6834f5/README.md). Não constitui gramática concorrente.

## Contrato

- Entrada: Scripton explícito ou resolvido e critério de custo.
- Saída: Candidato Scripton mais compacto ou fonte inalterada.
- Invariante: Somente aceitar transformações equivalentes; não prometer mínimo global.
- Dependências e convenções: [contratos comuns](../contracts.md).

## Pseudocódigo

```text
ADENSAR(fonte):
  base ← RESOLVER(fonte)
  melhor ← fonte
  gerar candidatos locais por:
    extrair magnitude/domínio/oitava comuns para bloco elegível
    remover atributos redundantes sob herança comprovada
    agrupar sequência onde a estrutura e escopos forem preservados
    usar repetição para ocorrências realmente equivalentes
    introduzir S para estruturas reutilizáveis com contexto preservado
  para cada candidato:
    validar e resolver candidato
    se CORE-12 confirma equivalência e custo(candidate) < custo(melhor):
      melhor ← candidato
  repetir busca até não haver melhora ou limite de capacidade declarado
  retornar melhor e justificativas, conservando fonte
```

## Fluxograma lógico

```mermaid
flowchart TD
 A[Entrada] --> B[Gerar candidato local]
 B --> C[Reprocessar e comparar]
 C --> D[Medir custo de escrita]
 D --> E{Melhora comprovada?}
 E -->|Sim| F[Retornar resultado]
 E -->|Não| G[Preservar fonte e reportar limitação]
```

O pseudocódigo detalha a recursão e os diagnósticos; o diagrama resume o fluxo principal.

## Execução manual

4e4 4f4 8d4 8a4 → 4(e f 8(d a))4 sob mesmo domínio; só aceitar após reprocessamento. 1c4^4 não equivale a 4c4.

## Critérios de conformidade

Não confundir redução textual com compressão binária ótima; custo pode ser caracteres ou bytes declarados; empates não exigem escolha normativa.

## Revisão de contexto local — 19/12/2026

Não fundir trechos atravessando fronteiras K/k sem demonstração de equivalência dos contextos e relações; a política inicial pode deixar tais fontes intactas.

## Perfil implementado alpha.4

Gerar candidatos de serialização com herança de magnitude e oitava em sequências de eventos simples e repetições de sublistas textualmente idênticas (até 64 objetos por padrão). Preservar delimitadores, K/k, I/X/T/U, referências e supressões. Não fundir ataques em sustentação nem reorganizar arbitrariamente ramos paralelos. Selecionar somente candidatos estritamente menores com compare() equivalente no perfil nominal-observável. A saída original permanece quando não houver prova no perfil; não é um otimizador global. A extração automática de novas predefinições S ainda não é implementada.
