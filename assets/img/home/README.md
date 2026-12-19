# Capas dos cards da página inicial

Os cards de `index.html` apontam para estes arquivos, e cada um é também a imagem de compartilhamento (`og:image`) da página da ferramenta:

| Arquivo | Card / página |
|---|---|
| `banner.jpg` | Gerar banner (`/banner/`) |
| `story.jpg` | Gerar story (`/story/`) |
| `links.jpg` | Links rastreáveis (`/links/`) |
| `qrcode.jpg` | QR Code (`/qrcode/`) |

- **Proporção 4:3, 800×600 px.** Para trocar, salve por cima com o mesmo nome.
- A imagem é cortada para preencher a área (como `object-fit: cover`): mantenha o principal no centro, porque no hover ela amplia 5%.
- Sem o arquivo, o card mostra o nome esperado no lugar da imagem.

A imagem OG da página inicial é `assets/img/og.jpg` (1200×630).
