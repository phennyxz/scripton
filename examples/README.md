# Exemplos em Scripton

Arquivos de texto **`.scriptn`** com a fonte musical, sem envelope JSON. Os JSON históricos continuam sendo manifestos e resultados de testes, não o formato da música. A extensão adotada aqui é `.scriptn`; os executores históricos também usaram `.scripton`, mas o conteúdo é o mesmo.

## Música completa

| Arquivo | Notas | Duração nominal | Origem |
|---|---:|---:|---|
| [Bach — Prelúdio I BWV 846](music/bach-bwv846.scriptn) | 533 | 31453/264 s | EXP-001-C1, fonte regenerada com o conversor congelado |
| [Petzold — Minueto em Sol](music/petzold-minueto-sol.scriptn) | 408 | 640/7 s | Regeneração a partir da edição PianoXML de domínio público |
| [Minueto — adensado](music/petzold-minueto-sol-adensado.scriptn) | 408 | 640/7 s | Adensamento nominalmente equivalente |

[Proveniência, revisões, direitos e hashes](music/manifest.json). O Bach foi regenerado da entrada com o mesmo SHA-256 usado em C1; não se alega recuperação dos bytes do artefato histórico. A obra de Bach é de domínio público e a coleção se apresenta como tal, embora o XML individual não declare direitos; não se redistribui o XML ou a edição gráfica. A fonte do Minueto apresenta os mesmos números registrados no [relatório original](../reports/interoperabilidade-minueto-alpha4.md), sem prova de identidade do arquivo histórico. O relatório de C1 permanece inconclusivo quanto à comparação acústica externa.

## Controles dos experimentos

- [Grupo A](experiments/A): 10 fontes válidas, 5 [entradas propositalmente inválidas](experiments/A/invalid) e 30 [transformações](experiments/A/transformations). Extração literal dos JSON de entrada e resultado, sem reescrita.
- [Grupo B](experiments/B): 11 conversões dos controles W3C MusicXML (MIT, [licença](experiments/B/LICENSE)). Regeneradas com o conversor congelado `db00623`, partindo dos blobs referenciados pelos manifestos B1/B2; eventos comparados com os resultados arquivados. B07 foi corretamente recusado (microtonalidade fora do perfil), por isso não há arquivo musical correspondente.
- Grupos C e D: das 12 obras, somente C1/Bach e D01/Bach foram convertidas na rodada original; D03/Beethoven foi convertido na rodada posterior de grace. Os demais casos foram recusados ou inconclusivos, não há fonte integral válida para entregar. Os resultados externos não equivalem a homologação acústica.

## Cópias para pesquisa local (ASAP)

A metodologia original restringiu a redistribuição de partituras e sequências integrais do ASAP (CC BY-NC-SA 4.0). As fontes D01 (Bach BWV 868, 417 notas) e D03 (Beethoven Waldstein, II, 495 notas) podem ser regeneradas em diretório externo ao repositório, com o conversor exato, validação do hash da entrada e verificação da extração:

```sh
python tools/export-research-score.py D01 --output-dir ../scripton-research
python tools/export-research-score.py D03 --output-dir ../scripton-research
```

Precisa de checkout Git com histórico completo, Python, Node e acesso à fonte original (ou `--input caminho.musicxml`). Não há alteração nos relatórios históricos. A ferramenta não publica esses arquivos.

## Teste

```sh
node tools/test-examples.mjs
```

Valida os 59 arquivos Scripton versionados (54 válidos, 5 inválidos intencionais) e a equivalência do Minueto adensado.
