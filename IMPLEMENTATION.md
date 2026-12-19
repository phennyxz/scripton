# Scripton Core — implementação experimental alpha.2

Referência normativa: [especificação única (revisão aa34e36)](https://github.com/phennyxz/scripton/blob/aa34e36369906bcaa0641ba5c9d371bfec6834f5/README.md).

`npm test` executa 17 casos nesta revisão. A API monolítica mantém `parseScripton`, `expandScripton` e `normalizeScripton`. O resultado mantém key/measure globais; cada evento e relação também expõe key/measure efetivos. U/u é opcional e preservado na expansão e normalização. Não fornece comparação/compactação/divisiva da fachada modular, motor de áudio, limites de barras ou mapas de andamento.

Para integrar o Atril, usar preferencialmente o Scripton.js alpha.3 (API modular). A aprovação dos testes não é homologação integral.
