# 0003 — Dependências raras e copiadas para o repositório

**Data:** 2026-12-18 · **Situação:** aceita

## Contexto
Sem npm, as libs teriam de vir de CDN ou ficar no repositório. CDN cria dependência de terceiros e pode sair do ar ou mudar.

## Decisão
Evitar dependências. Quando uma for necessária (ex.: QR Code, ZIP), copiar o arquivo para `assets/vendor/`, com nome e versão (`qrcode-1.5.3.min.js`) e a licença, e registrar uma decisão própria justificando.

## Consequências
- O Hub funciona mesmo se uma CDN cair.
- Atualizar uma lib é manual.
