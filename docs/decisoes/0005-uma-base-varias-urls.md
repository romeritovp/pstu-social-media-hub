# 0005 — Uma base de código, uma URL por ferramenta

**Data:** 2026-12-18 · **Situação:** aceita

## Contexto
O Hub terá várias ferramentas (story, banner, carrossel, QR Code, links). Opções: um app único de página só, ou páginas separadas.

## Decisão
Cada ferramenta tem sua própria URL e página (`/story/`, `/banner/`...), e todas compartilham CSS e módulos JS em `assets/`, além de um único `api.php`.

## Consequências
- Links diretos para cada ferramenta (fácil de mandar no WhatsApp).
- Cada página carrega só o que usa.
- Marca, busca de matérias e exportação existem em um só lugar.
