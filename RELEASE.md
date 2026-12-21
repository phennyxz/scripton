# Scripton v0.1-alpha — baseline consolidada

**Estado:** pronta para uso e integração experimental, 20/12/2026. Não é uma norma estável, certificação ou homologação científica integral.

A especificação única em [README.md](README.md) continua sendo a autoridade normativa. A coleção [Core](core/README.md) descreve os algoritmos independentemente de linguagem; [Scripton.js](implementations/javascript/README.md) é a implementação executável de referência (versão de implementação 0.1.0-alpha.4). A API monolítica anterior alpha.2 permanece no histórico (220126de7a60eff7de8e3e2704c1cd3c1e4a1f58) e não é uma segunda implementação mantida em main.

## Conteúdo

- Core, biblioteca JavaScript, normalização, adensamento e comparação nominal.
- Conversor MusicXML explícito, conservador por padrão; perfil ornamental gráfico opt-in (`--grace-profile graphical`).
- [Repertório opcional](repertoire/README.md) para intérpretes, com 26 técnicas.
- Testes de regressão e [protocolo](docs/research/SCRIPTON-PAE-001.md), [relatório](docs/research/SCRIPTON-REL-001.md) e resultados históricos dos experimentos independentes de referência.

## Critérios de aceitação da alpha

Sobre a árvore de código de a29198378ddbe80987baf9d96417511b579d7c14, com Node 24.24.0 e Python 3.12.16: `npm test` 40/40; `node tools/test-repertoire.mjs` 13 asserções; `python tools/test-grace-profile.py` 13/13. As três verificações constituem a regressão automatizada em CI. Os resultados de pesquisa permanecem vinculados às suas revisões e não são reclassificados como aprovações universais.

O experimento externo registrou 26 PASS, 12 INCONCLUSIVE e 1 OUT_OF_SCOPE em 39 casos. A comparação externa ainda não estabelece identidade acústica integral; o workflow histórico de referência externa apresentou falha no passo de comparação e permanece reproduzível por execução manual, sem alterar seu critério de saída. O corpus de grace perfil 0.2 confirmou uma obra adicional internamente (495/495 eventos), não uma validação acústica independente. Casos MusicXML fora do perfil continuam recusados explicitamente. Nenhuma mudança normativa é realizada pela consolidação.

## Integração

Consumir a fachada modular exportada pelo pacote raiz, não implementar outro parser. Atril, Caixa, Capela e Batuta ainda precisam adaptar-se à API apropriada e declarar suas capacidades de interpretação. Não confundir validade estrutural com suporte de renderização ou síntese.

Próxima evolução: ampliar cobertura de importação e resolver diagnósticos documentados, mantendo a regressão desta baseline.

## Motor único para STON/PSTON

A implementação de referência vigente é **scripton.js 0.1.0-alpha.4**, distribuída em `implementations/javascript/dist/scripton-core.mjs` com seu `engine-lock.json`. O bundle não modifica a semântica: é gerado da fachada modular via `esbuild@0.28.2 implementations/javascript/src/index.js --bundle --format=esm --minify --outfile=implementations/javascript/dist/scripton-core.mjs`. A revisão de origem `ba02e2880d75d99c4a9318338c8d0c7b8f007035` contém os mesmos 14 módulos que a revisão b1af3f1021e6ef35c480b1957218e99b85623125. O script `node tools/verify-engine.mjs [bundle-consumidor] [lock-consumidor]` verifica a identidade dos módulos, o SHA-256 do bundle, a versão e a equivalência dos resultados em todo o corpus STON, inclusive casos inválidos.

**Regra de integração:** nenhum software que declare suporte a STON ou PSTON pode validar, resolver ou reinterpretar Scripton com parsers históricos, implementações locais divergentes ou fallback para versões antigas. Integre o bundle/lock oficial ou a própria fachada modular idêntica. Ao atualizar o motor, execute a regressão completa do Scripton, gere o lock/bundle novamente e atualize os consumidores; CI deve impedir divergências com a referência vigente. Um carimbo histórico de arquivo não seleciona o motor. Capacidade de edição/síntese é uma verificação independente da validade musical. A adoção como baseline operacional não implica certificação acústica ou norma estável.
