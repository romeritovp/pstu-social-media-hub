# 0002 — Links rastreáveis só por UTM

**Data:** 2026-12-18 · **Situação:** aceita

## Contexto
Rastrear quais perfis e formatos trazem leitores. As opções eram um encurtador próprio (com banco e painel) ou parâmetros UTM lidos pelo GA4 do site.

## Decisão
Só UTM, com a convenção de [utm.md](../utm.md). Sem encurtador e sem banco.

## Consequências
- Zero infraestrutura extra; as métricas ficam no GA4 do Opinião Socialista.
- Links ficam longos (no story, isso não importa, porque vão no sticker de link).
- O Hub não mostra contagem de cliques; quem quiser os dados consulta o GA4.
