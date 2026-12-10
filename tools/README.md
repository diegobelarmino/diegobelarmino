# tools

Gerador dos SVGs do README.

```bash
node tools/build-assets.mjs
```

## De onde vêm os dados

O script lê `assets/data/profile.json`, procurando nesta ordem:

1. `./assets/data/profile.json` (cópia local, opcional)
2. `../diegobelarmino.github.io/assets/data/profile.json` (repositório do site)

O segundo caminho é o normal no setup lado a lado: o site é a fonte única da
verdade e este repositório apenas renderiza.

## O que é gerado

| Arquivo | Uso |
| --- | --- |
| `banner.svg` | topo do README, linkando para o site |
| `titulo-*.svg` | títulos de seção |
| `pilares.svg` | as oito frentes de trabalho |
| `arquitetura.svg` | stack em camadas, da experiência à segurança |
| `seguranca.svg` | controles de segurança em profundidade |
| `processo.svg` | fluxo de entrega |
| `formacao.svg` | o que está em formação (Swift/iOS) |
| `stack.svg` | tabela completa de stack |
| `projeto-*.svg` | um card por projeto |

Tudo com animação SMIL (`<animate>`), que roda dentro de `<img>` no GitHub.
Nada de JavaScript: SVG carregado como imagem não executa script.

## Editar

- **Conteúdo:** altere o `profile.json` no repositório do site e rode o script.
- **Visual:** cores e fontes ficam no objeto `P`, no topo do script.
