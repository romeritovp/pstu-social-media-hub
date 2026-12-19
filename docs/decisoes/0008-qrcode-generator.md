# 0008 — Biblioteca de QR Code: qrcode-generator

**Data:** 2026-12-19 · **Situação:** aceita

## Contexto
Gerar QR Code exige codificação com correção de erros Reed-Solomon, escolha de máscara e tabelas de capacidade por versão. Reescrever isso é arriscado e difícil de testar. Pela [0003](0003-dependencias-vendorizadas.md), dependências só entram quando reescrever é claramente pior.

## Decisão
Usar **qrcode-generator 2.0.4** (Kazuhiko Arase, licença MIT), arquivo `dist/qrcode.mjs` copiado sem alterações para `assets/vendor/qrcode-generator-2.0.4.mjs`, com cabeçalho de origem e licença. É um módulo ES puro: só faz cálculo, sem rede, sem DOM, sem dependências. ~52 KB.

A biblioteca só fornece a matriz (`isDark`). O desenho (PNG no canvas e SVG) é nosso, para controlar cor, fundo, emblema e legenda.

Alternativas descartadas: CDN (proibido pela 0003); bibliotecas maiores com desenho embutido (mais peso, menos controle).

## Consequências
- Atualizar = baixar a nova versão, revisar e trocar o arquivo (o nome leva a versão).
- Com o emblema no centro, o código usa correção de erro **H** (aguenta ~30% coberto); sem emblema, **M**.
