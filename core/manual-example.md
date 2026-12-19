# Execução manual integrada

Fonte:

```text
BPM120;4R-1;ts(4(e f 8(d a))4)
```

1. Léxico: reconhecer BPM, 120, separador, figura 4, R, sinal −, razão 1, separador, seletor ts, delimitadores e atributos contíguos.
2. Árvore: aplicação ts sobre sucessão externa; filho bloco com magnitude 4 e oitava 4; seus filhos e, f e bloco de magnitude 8 com d e a.
3. Declarações: B=120, P=120, r=1, domínio −, figura 1/4.
4. Referências: ts é staccato oficial; nenhuma lista autoral requerida.
5. Herança: magnitude 4,4,8,8; oitava 4 para todos; domínio −.
6. Modificadores: staccato em todos os eventos, com escopo original preservado.
7. Tempo:

| Evento | Início | Duração | Término |
|---|---:|---:|---:|
| E4 | 0 | 1/8 | 1/8 |
| F4 | 1/8 | 1/8 | 1/4 |
| D4 | 1/4 | 1/16 | 5/16 |
| A4 | 5/16 | 1/16 | 3/8 |

8. Explicitação: `BPM120;4R-1;ts((-4e4 -4f4 (-8d4 -8a4)))` conserva os três níveis de sucessão, sem atributos herdados de tempo ou oitava.
9. Normalização: valores positivos em dezesseis avos; MDC=1, MMC=16; UPM960 e R8. Texto: `BPM120;UPM960;4R8;ts((+2e4 +2f4 (+1d4 +1a4)))`.
10. Divisiva: 60/(120×1/8)=4 e 60/(120×1/16)=8; conversão exata possível com BPM preservado.
11. Adensamento: fonte original é candidata de menor custo frente às formas explícitas; não se prova mínimo global.
12. Comparação: alturas, ocorrências, posições, durações, escopos e figura são preservados; total 3/8 s. A normalização muda UPM/R, não a pulsação. Não se afirma equivalência acústica entre executores.

Cálculos conferidos por derivação manual; não constituem resultado de software homologado.
