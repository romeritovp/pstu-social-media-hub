# Arquitetura

## Visão geral

```
 Navegador (HTML + JS puro)                     Servidor (PHP)                 Ghost
┌───────────────────────────────┐   fetch   ┌──────────────────┐  cURL   ┌──────────────────┐
│ story/ banner/ carrossel/ ... │ ────────▶ │ api.php          │ ──────▶ │ Content API      │
│  └ assets/js/core/*.js        │ ◀──────── │  + config.php    │ ◀────── │ /ghost/api/...   │
│  <canvas> → PNG (download)    │  JSON/img └──────────────────┘         │ /content/images/ │
└───────────────────────────────┘                                         └──────────────────┘
```

Tudo o que dá para fazer no navegador é feito no navegador: desenhar, exportar, montar link UTM, gerar QR Code. O PHP existe só por dois motivos:

1. **Guardar a Content API Key** fora do código público.
2. **Contornar o CORS das imagens**: imagem de outro domínio desenhada no canvas impede o `toBlob()`. O proxy baixa a imagem e a devolve do mesmo domínio.

## Estrutura de pastas (alvo)

Uma base de código, uma URL por ferramenta. Cada ferramenta é uma página própria (`/story/`, `/banner/`...), e todas importam os mesmos módulos de `assets/js/core/`. Assim a marca, a busca de matérias e a exportação são escritas uma vez.

```
/
├── index.html              ✔ página inicial do Hub (cards das ferramentas)
├── story/index.html        ✔ movido (JS ainda dentro do HTML)
├── banner/index.html       ✔ feito (index.html + banner.js)
├── carrossel/index.html
├── qrcode/index.html       ✔ feito (index.html + qrcode.js)
├── links/index.html        ✔ feito (index.html + links.js)
├── assets/
│   ├── css/                hub.css (entrada) + tokens, reset, base, layout, components, utilities (ver ui.md)
│   ├── js/core/            ✔ módulos ES compartilhados
│   │   ├── dom.js          $, el(), store (localStorage seguro), debounce
│   │   ├── ghost.js        busca de matérias, imagens via proxy, tag principal, autor
│   │   ├── seletor.js      painel "Matérias" reutilizável (busca, paginação, escolha)
│   │   ├── canvas.js       cor, quebra de linha, imagem em cover, carga de fontes
│   │   ├── marca.js        logos, paleta, editorias, tingimento de SVG
│   │   ├── utm.js          montagem de links (ver utm.md)
│   │   ├── canais.js       canais de compartilhamento (WhatsApp grupo, story…) e atalhos das redes
│   │   ├── exportar.js     download PNG, cópia para a área de transferência
│   │   ├── icones.js       ícones das redes em SVG (Simple Icons, CC0)
│   │   └── ui.js           amostras de cor, controle segmentado, diálogo do @
│   ├── vendor/             libs de terceiros copiadas: qrcode-generator-2.0.4.mjs (ver decisoes/0008)
│   └── marca/              ✔ os_logo.svg, os_emblema.svg (fontes auto-hospedadas: pendente)
├── api.php                 proxy único
├── config.example.php      modelo de configuração (versionado)
└── config.php              configuração real (fora do git)
```

Módulos JS via `<script type="module">`, sem bundler. Os navegadores atuais suportam isso nativamente. Os módulos acham o proxy e os logos por caminho relativo a eles mesmos (`new URL(…, import.meta.url)`), então funcionam em qualquer pasta de ferramenta.

## API do proxy

| Chamada | Função |
|---|---|
| `api.php?action=posts&page=1&q=termo&tag=slug` | Lista matérias (18 por página), com tags e autores |
| `api.php?action=post&slug=...` | *(planejado)* Matéria completa com `html`, para o carrossel |
| `api.php?action=img&url=https://...` | Devolve a imagem; só aceita hosts de `IMG_HOSTS` e tipos jpeg/png/webp/gif |

Respostas de erro: JSON `{ "error": "mensagem" }` com código HTTP adequado. Cache: matérias 2 min, imagens 1 dia.

## Estado atual

A página inicial, o **banner**, os **links** e o **QR Code** já seguem a estrutura acima. O **story** já está em `story/` e usa o CSS global e os logos de `assets/marca/`, mas o JS dele ainda está dentro do HTML, sem os módulos de `assets/js/core/`. A migração está em [roadmap.md](roadmap.md).
