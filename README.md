# Diego Belarmino

Desenvolvedor Python. Trabalho com Flask, MySQL e deploy em Linux/Windows — do banco ao Nginx.

## O que estou construindo

**[inspecao](https://github.com/diegobelarmino/inspecao)** — biblioteca Python para inspeção de peças com regras declarativas, armazenamento em caixas e relatório. Sem dependências, 100% testada.

```python
from inspecao import Conjunto, Faixa, Inspecao, Peca

inspecao = Inspecao([
    Faixa("peso", 95, 105, unidade="g"),
    Conjunto("cor", {"azul", "verde"}),
])

inspecao.avaliar(Peca("QL-001", peso=100, cor="azul")).aprovado  # True
```

**[trabalho-unifecaf](https://github.com/diegobelarmino/trabalho-unifecaf)** — aplicação web de gestão de qualidade e armazenamento de peças: Flask, MySQL, autenticação e painel de relatórios.

## Stack

Python · Flask · MySQL · SQL · Nginx · Git · Linux · Windows

## Contato

- GitHub: [@diegobelarmino](https://github.com/diegobelarmino)
- Issues e discussões nos repositórios acima
