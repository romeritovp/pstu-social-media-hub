# Gerador de Banners

**Endereço:** `/banner/`. **Saída:** PNG 1080×1350 (retrato 4:5) ou 1080×1080 (quadrado) e link UTM.
Primeira ferramenta construída sobre os módulos compartilhados de `assets/js/core/`.

## Anatomia da peça (de cima para baixo)

| Elemento | Detalhe |
|---|---|
| **Aba** | Retângulo na cor da editoria, colado no topo, cantos de baixo arredondados. Logo branco + `/editoria` em Source Serif 4 |
| **Fundo** | Sólido: **preto com texto branco** (padrão) ou **branco com texto preto** |
| **Foto** | Zoom 100% = largura da peça, presa no topo. Fotos de jornal (4:3, 16:9) ficam inteiras na largura, sem recorte estranho; o espaço abaixo é o fundo. Zoom e posição ajustáveis; a posição vertical só age quando a foto passa da altura da peça |
| **Degradê** | Na cor do fundo. Dois: um funde a base da foto no fundo; outro, de transparente até quase sólido a partir de ~460 px acima do bloco de texto, garante a leitura (intensidade ajustável) |
| **Acima do título** | Uma de três: **pílula do autor** (cor da editoria, emblema + nome em Montserrat 600), **chamada** (caixa com Oswald 700, cor própria) ou nada |
| **Título** | Oswald 700, caixa alta, branco, centralizado. Tamanho automático (até 4 linhas) ou manual |
| **Destaque** | Trechos do título entre `[colchetes]` ganham fundo na cor da editoria; cada trecho começa numa linha nova |
| **Linha fina** | Source Serif 4, centralizada, branca ou "tom da editoria" (cor misturada com branco); até 3 linhas |
| **Rodapé** | Montserrat 500: "Leia em: site" (esquerda), "Foto: crédito" (centro), "@perfil" (direita). Itens vazios somem; a fonte encolhe até 20 px e, se ainda não couber, o item mais longo é cortado com reticências |

O bloco de texto é montado **de baixo para cima**, a partir do rodapé. Se não couber, a linha fina perde linhas antes de o título diminuir. O texto nunca sobe acima de 42% da altura (36% no quadrado), para preservar a foto.

## Preenchimento automático ao escolher a matéria

| Campo | Origem no Ghost |
|---|---|
| Editoria e cor | Primeira tag que não seja técnica (`capa`, `manchete-*`, `video-home`), mapeada em `EDITORIAS` (`assets/js/core/marca.js`) |
| Autor | Primeiro autor, sem o local ("Soraya Misleh, de São Paulo" → "Soraya Misleh") |
| Título, linha fina | `title`, `custom_excerpt` |
| Crédito da foto | `feature_image_caption`: só o que vem depois do último "Foto", "Fotos", "Imagem" ou "Crédito" (ex.: "…Gadi Eisenkot Foto Elad Malka" → "Elad Malka"); sem marcador, a legenda toda. Até 48 caracteres |

## Preferências guardadas no navegador

`banner_prefs`: formato, fundo, cor da chamada, cor da linha fina, "Leia em", perfil do rodapé e campanha UTM.

## UTM

Padrão: `source=instagram`, `medium=feed`, `content=banner`. O @ do perfil vai em `utm_campaign` (ver [utm.md](../utm.md)).
