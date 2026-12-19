# Conversor de referência MusicXML → Scripton (perfil explícito experimental)

Parte do repositório Scripton, não da especificação normativa. Requer Python 3.10+ (biblioteca padrão) e, para verificação/adensamento, Node 20+ com Scripton.js alpha.4. Executar na raiz do repositório:

```sh
python3 converters/musicxml/convert.py entrada.musicxml --output explicito.scripton --report conversao.json
node tools/verificar-importacao.mjs explicito.scripton conversao.json
node tools/adensar.mjs explicito.scripton --output adensado.scripton
node tools/verificar-importacao.mjs adensado.scripton conversao.json
npm test
```

A conversão não chama o adensador. Os destinos precisam ser novos arquivos. Para uma fonte sem indicação de modo tonal, informe `--assume-mode major` ou `--assume-mode minor` se a hipótese for conhecida; o relatório registra a decisão. Em arquivo sem BPM, informe `--bpm 120` (exemplo, não valor padrão). Um BPM explícito no XML não pode ser substituído pelo argumento.

## Perfil

- MusicXML score-partwise UTF-8 não compactado; duração e posicionamento em frações exatas da semínima (sound tempo), com grade por MMC dos denominadores.
- Conserva os compassos executados como objetos delimitados, as partes como ramos paralelos, as pautas/vozes dentro de cada compasso, acordes de durações/técnicas comuns, pausas e simultaneidade. Sobreposições exigem ramos adicionais. Acrescenta apenas pausas necessárias para representar deslocamentos e comprimento do compasso. Não usa uma pausa desde a origem para cada nota.
- Escreve temporizador e oitava explícitos de cada objeto tonal, sem extração de S, herança, ^N ou compactação para encurtar texto. Repetições simples são expandidas com ordem explícita.
- Tonalidade maior/menor e compasso completos por K/k global ou local; mantém altura escrita. Não inventa modo ausente. Designação de instrumento U/u por parte (se presente), sem resolver timbre. Staccato é mapeado para ts, sem alterar duração nominal.
- Partes alinhadas pelos compassos e mapas de repetição; outras estruturas precisam de extensão do conversor. Preserve a fonte e o relatório para grafia, associação por pauta/voz e estrutura original de repetições.
- Rejeita recursos cuja conversão nominal não seja assegurada neste perfil, por exemplo ligaduras de prolongamento, graça, transposição, notas não tonais, casas de repetição, repetições aninhadas, navegação da capo, modos não maior/menor, microtons, métrica aditiva e mudanças objetivas de andamento. Essas rejeições não provam limitações normativas da linguagem.
- Relata perdas de apresentação, slurs, dinâmica, letras, indicações textuais, ornamentos e outros elementos reconhecidos, sem atribuir-lhes significados inventados. Não é um validador completo de MusicXML nem detecta todas as extensões possíveis. Importação nominal não garante fidelidade visual ou acústica. Limites do importador: 16 MB, grade de até um milhão, expansão até 10 mil compassos e repetição de até 32 vezes; limites do executor podem ser menores.

## Verificação

O relatório registra eventos tonais extraídos (altura, origem/duração racionais em segundos, K/k, U/u, staccato e origem part/voice/staff), ordem dos compassos e avisos. O verificador compara o multiconjunto de notas e a duração nominal do resultado do motor com essa extração; não valida o XML de forma independente, nem prova preservação de toda a estrutura. Testes sintéticos possuem expectativas manuais independentes; o teste Minueto em Sol também foi confrontado com a conversão histórica sem adensamento.

O campo de voz/pauta no relatório é origem autoral; os caminhos de ramo do motor são estruturais e não identificadores persistentes de voz musical.

## Adensador independente

`compact(source)` é a API JS, `tools/adensar.mjs` é seu CLI. O adensador busca sequências/repetições textuais idênticas, herança de magnitude e oitava, respeitando delimitadores, modificadores e contextos. Não reorganiza vozes de um script arbitrário, não infere partes nem gera novas predefinições S automaticamente. Procura padrões de até 64 objetos consecutivos. Cada candidato precisa ser estritamente menor e passar a comparação nominal-observável; caso contrário deixa o original intacto. O perfil de comparação não prova equivalência universal.
