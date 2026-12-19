# Social Media Hub — PSTU

Geradores de stories, banners, carrosséis, QR Codes e links UTM para a militância, a partir das matérias do Opinião Socialista (Ghost).

HTML + JS puro no navegador, PHP mínimo no servidor, sem etapa de build. Roda em hospedagem compartilhada (Hostgator, Hostinger).

- Documentação: [docs/](docs/README.md)
## Ferramentas

| Endereço | O que faz |
|---|---|
| `/banner/` | Banner de feed (1080×1350 ou 1080×1080) a partir de uma matéria |
| `/story/` | Story (1080×1920) a partir de uma matéria |
| `/links/` | Link da matéria com UTM para cada rede, com mensagem pronta |
| `/qrcode/` | QR Code de qualquer link, em PNG e SVG, com UTM opcional |

## Rodar local

```sh
cp config.example.php config.php   # e preencha CONTENT_KEY (nunca vai para o git)
php -S localhost:8000
```

Abra http://localhost:8000/. Para subir no servidor, veja [docs/deploy.md](docs/deploy.md).
