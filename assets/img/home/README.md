# Capas dos cards da página inicial

Os cards de `index.html` já apontam para estes arquivos. Basta salvar aqui com o nome exato:

| Arquivo | Card |
|---|---|
| `banner.webp` | Gerar banner |
| `story.webp` | Gerar story |
| `links.webp` | Links rastreáveis |
| `qrcode.webp` | QR Code |

- **Proporção 4:3**, de preferência **800×600 px** (nítido em telas de alta densidade).
- **WebP**, até ~80 KB cada. Para usar JPG ou PNG, troque a extensão no `src` do card em `index.html`.
- A imagem é cortada para preencher a área (como `object-fit: cover`): mantenha o principal no centro, porque no hover ela amplia 5%.
- Enquanto o arquivo não existir, o card mostra o nome esperado no lugar da imagem.
