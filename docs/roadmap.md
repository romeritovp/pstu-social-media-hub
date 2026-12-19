# Roadmap

## Fase 0 — Organização (agora)

- [x] CLAUDE.md e docs/
- [x] Chave do Ghost fora do código (`config.php` + `.gitignore`)
- [ ] Fechar o manual de marca mínimo ([marca.md](marca.md))

## Fase 1 — Estrutura comum

- [x] Mover o gerador de story para `story/index.html`
- [x] CSS global em `assets/css/` ([ui.md](ui.md))
- [x] Módulos compartilhados em `assets/js/core/` (dom, ghost, seletor, canvas, marca, utm, exportar, ui)
- [x] Logos em `assets/marca/`
- [ ] Story: trocar o JS embutido pelos módulos de `assets/js/core/` (banner, links e QR Code já usam)
- [ ] Renomear `proxy.php` → `api.php`
- [x] Página inicial do Hub (`index.html`), com os cards das 4 ferramentas
- [ ] Imagens dos cards da página inicial (`assets/img/home/`)
- [ ] Auto-hospedar as fontes

## Fase 2 — Novas ferramentas

- [x] Links rastreáveis (`/links/`): [ferramentas/links.md](ferramentas/links.md)
- [x] QR Code de qualquer link (`/qrcode/`): [ferramentas/qrcode.md](ferramentas/qrcode.md), lib em [decisoes/0008](decisoes/0008-qrcode-generator.md)
- [x] Banner / post de feed (1080×1350 e 1080×1080): [ferramentas/banner.md](ferramentas/banner.md)
- [ ] Carrossel: `action=post` no proxy, a pessoa escolhe os trechos, exporta ZIP
