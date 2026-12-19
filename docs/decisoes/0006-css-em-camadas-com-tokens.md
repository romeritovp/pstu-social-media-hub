# 0006 — CSS global em camadas, com tokens

**Data:** 2026-12-18 · **Situação:** aceita

## Contexto
O esboço do gerador de story tinha todo o CSS num `<style>` dentro do HTML: regras duplicadas, raios e tamanhos soltos (6, 8, 10, 12px), estilos inline. Com várias ferramentas, isso não escala.

## Decisão
Um CSS global em `assets/css/`, carregado por `hub.css`, organizado em `@layer` (tokens, reset, base, layout, components, utilities, page). Tokens em três níveis (primitivos, semânticos, de componente). Componentes com nomes BEM e estado por atributos ARIA. Tema claro/escuro com `light-dark()`. Sem pré-processador.

## Consequências
- Mudar o visual do Hub inteiro = editar `tokens.css`.
- `hub.css` usa `@import`, que gera algumas requisições a mais. São arquivos pequenos e cacheados; se pesar, juntar à mão num arquivo só continua sem exigir build.
- Exige navegadores de 2023 para cima (`@layer`, `light-dark()`, `:where()`), o que cobre os celulares em uso.
