# 0007 — Interface neutra: a peça é a protagonista

**Data:** 2026-12-18 · **Situação:** aceita

## Contexto
A primeira versão do CSS global usava o vermelho do jornal no cabeçalho, nos botões e nas seleções, e Oswald em caixa alta nos títulos. A interface competia com a peça que está sendo gerada.

## Decisão
Interface sóbria e minimalista, na linha de ferramentas como o Notion: cinzas quentes, colunas laterais encostadas na tela, barra do topo fina, tipografia em uma família só (Source Sans 3), sem caixa alta. O vermelho sai da interface e fica só no selo da marca e nas peças. A ação principal é neutra e invertida; seleção é indicada por um fundo um tom acima. Detalhes em [ui.md](../ui.md).

## Consequências
- A peça passa a ser o elemento de maior contraste na tela.
- Controles mais compactos com mouse (36px), maiores em tela de toque (44px).
- Oswald continua carregada, mas só para desenhar as peças.
