# Deploy

## Requisitos da hospedagem

- PHP 7.4 ou mais novo, com a extensão **cURL** (padrão em Hostgator e Hostinger).
- HTTPS ativo (a área de transferência do navegador só funciona em HTTPS).
- `allow_url_fopen` não é necessário.

## Primeira publicação

1. Envie todos os arquivos do repositório por FTP ou pelo gerenciador de arquivos do cPanel/hPanel (pode ser uma subpasta, ex.: `/hub/`).
2. No servidor, copie `config.example.php` para `config.php` e preencha `CONTENT_KEY`.
3. **Imagens de compartilhamento:** as tags `og:image` das 5 páginas usam o endereço completo de produção (`https://apps.romeritopontes.com.br/pstu/assets/img/…`), porque Facebook, WhatsApp e X não aceitam caminho relativo. Se o Hub mudar de endereço, troque nas 5 páginas e teste no [depurador do Facebook](https://developers.facebook.com/tools/debug/).
4. Abra o endereço: a página inicial lista as ferramentas. Entre em `/banner/`, `/story/`, `/links/` e `/qrcode/` e confira se as matérias carregam.

## Atualizações

Envie só os arquivos alterados. **Não sobrescreva o `config.php`** do servidor.

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| "Não consegui carregar as matérias" | `config.php` ausente ou chave errada; cURL desativado |
| PNG não baixa / canvas em branco | Imagem não passou pelo proxy, ou host fora de `IMG_HOSTS` |
| "Copiar link" não funciona | Site sem HTTPS |
