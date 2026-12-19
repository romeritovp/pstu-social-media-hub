# 0001 — HTML/JS puro, PHP mínimo, sem build

**Data:** 2026-12-18 · **Situação:** aceita

## Contexto
O Hub precisa rodar em hospedagem compartilhada brasileira barata (Hostgator, Hostinger), mantida por militantes sem rotina de DevOps. Essas hospedagens oferecem PHP e FTP, não Node.

## Decisão
Navegador: HTML, CSS e JS puro (módulos ES nativos). Servidor: PHP mínimo, só para guardar a chave do Ghost e contornar o CORS das imagens. Sem npm, bundler ou framework.

## Consequências
- Deploy é copiar arquivos. Qualquer pessoa consegue manter.
- Sem tipagem nem minificação; o código precisa ser organizado em módulos pequenos para não virar um arquivo gigante.
