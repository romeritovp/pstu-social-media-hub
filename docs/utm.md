# Convenção de links UTM

Links rastreáveis são **só UTM**: parâmetros na URL da matéria, lidos pelo GA4 do site. Não há encurtador nem banco no Hub (ver [decisoes/0002](decisoes/0002-links-somente-utm.md)).

## Parâmetros

| Parâmetro | O que é | Valores |
|---|---|---|
| `utm_source` | Rede onde o link circula | `instagram`, `facebook`, `whatsapp`, `x`, `telegram`, `tiktok`, `email`, `qrcode` |
| `utm_medium` | Formato dentro da rede | `story`, `feed`, `carrossel`, `bio`, `direct`, `mensagem`, `grupo`, `status`, `canal`, `post`, `email`, `cartaz`, `panfleto`, `jornal`, `faixa`, `adesivo`, `telao` |
| `utm_campaign` | **@ do perfil ou nome do núcleo** que compartilha, sem o @ | ex.: `pstu.sp` |
| `utm_content` | Variação da peça | ex.: `layout-manchete`, `slide-3` |

## Canais pré-definidos (ferramenta Links rastreáveis)

| Botão | `utm_source` | `utm_medium` |
|---|---|---|
| WhatsApp › Mensagem | whatsapp | mensagem |
| WhatsApp › Grupo | whatsapp | grupo |
| WhatsApp › Status | whatsapp | status |
| WhatsApp › Canal | whatsapp | canal |
| Instagram › Story | instagram | story |
| Instagram › Link na bio | instagram | bio |
| Instagram › Direct | instagram | direct |
| Facebook › Post no perfil | facebook | post |
| Facebook › Grupo | facebook | grupo |
| Telegram | telegram | mensagem |
| X (Twitter) | x | post |
| TikTok (bio) | tiktok | bio |
| E-mail | email | email |

QR Code (`utm_source=qrcode`): Cartaz → `cartaz`, Panfleto → `panfleto`, Jornal impresso → `jornal`, Faixa → `faixa`, Adesivo → `adesivo`, Telão ou slide → `telao`. No QR Code o UTM é opcional: liga sozinho para links do `opiniaosocialista.com.br` e desliga para links de outros sites, onde só serviria se o destino usasse Google Analytics.

Os geradores usam: story → `instagram` / `story`; banner → `instagram` / `feed`. Fonte única: `assets/js/core/canais.js`.

## Normalização

Todo valor passa por `slugify`: minúsculas, sem acento, só `a-z 0-9 . _ -`. O @ do perfil aceita `a-z 0-9 . _` e no máximo 30 caracteres (regras do Instagram). Valor vazio não entra no link.

## Exemplo

```
https://www.opiniaosocialista.com.br/materia-x/?utm_source=instagram&utm_medium=story&utm_campaign=pstu.sp&utm_content=layout-manchete
```

No GA4: *Aquisição de tráfego*, dimensão "Campanha da sessão", para ver os perfis que mais trazem leitores.

## Em aberto

- Usar `utm_campaign` para o perfil é uma escolha prática. Se um dia houver campanhas de verdade (ex.: "greve-2027"), o perfil pode migrar para `utm_term` ou para `utm_source_platform`. Decidir antes de ter muitos dados.
