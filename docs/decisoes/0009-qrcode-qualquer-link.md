# 0009 — QR Code de qualquer link, UTM opcional

**Situação:** aceita · dezembro de 2026

## Contexto

O QR Code nasceu para matérias do Opinião Socialista. Na prática a militância também precisa de QR para formulário de inscrição, convite de grupo de WhatsApp, vídeo, site de campanha. A [fonte única](../../CLAUDE.md) vale para o **conteúdo** das peças (texto, foto), não para o destino de um link.

## Decisão

- O campo principal do `/qrcode/` é **Link**, e aceita qualquer endereço `http(s)`. Sem `https://`, ele é acrescentado. A lista de matérias continua como atalho.
- O link de fora só é codificado no navegador. O servidor nunca o busca: o proxy segue restrito ao Ghost e aos hosts de imagem.
- **UTM opcional:** liga sozinho para links do `opiniaosocialista.com.br` e desliga para os demais. A pessoa pode mudar. Com UTM desligado, o link sai exatamente como foi colado.

## Consequências

- Links externos não aparecem no GA4 do Opinião; isso é dito na tela.
- O emblema do Opinião continua disponível (e ligado por padrão) também em QR de links externos, porque a peça é do partido.
