# Gerador de Banners

**Endereço:** `/banner/`. **Saída:** PNG 1080×1350 (retrato 4:5) ou 1080×1080 (quadrado) e link UTM.
Primeira ferramenta construída sobre os módulos compartilhados de `assets/js/core/`.

## Anatomia da peça (de cima para baixo)

| Elemento | Detalhe |
|---|---|
| **Aba** | Retângulo na cor da editoria, colado no topo, cantos de baixo arredondados. Logo branco + `/editoria` em Source Serif 4 |
| **Foto** | Ocupa a peça inteira (cover), com enquadramento e zoom ajustáveis |
| **Degradê** | Preto, de transparente até quase sólido, começando ~460 px acima do bloco de texto. Intensidade ajustável |
| **Acima do título** | Uma de três: **pílula do autor** (cor da editoria, emblema + nome em Montserrat 600), **chamada** (caixa com Oswald 700, cor própria) ou nada |
| **Título** | Oswald 700, caixa alta, branco, centralizado. Tamanho automático (até 4 linhas) ou manual |
| **Destaque** | Trechos do título entre `[colchetes]` ganham fundo na cor da editoria; cada trecho começa numa linha nova |
| **Linha fina** | Source Serif 4, centralizada, branca ou "tom da editoria" (cor misturada com branco); até 3 linhas |
| **Rodapé** | Montserrat 500: "Leia em: site" (esquerda), "Foto: crédito" (centro), "@perfil" (direita). Itens vazios somem; a fonte encolhe se não couber |

O bloco de texto é montado **de baixo para cima**, a partir do rodapé. Se não couber, a linha fina perde linhas antes de o título diminuir. O texto nunca sobe acima de 42% da altura (36% no quadrado), para preservar a foto.

## Preenchimento automático ao escolher a matéria

| Campo | Origem no Ghost |
|---|---|
| Editoria e cor | Primeira tag que não seja técnica (`capa`, `manchete-*`, `video-home`), mapeada em `EDITORIAS` (`assets/js/core/marca.js`) |
| Autor | Primeiro autor, sem o local ("Soraya Misleh, de São Paulo" → "Soraya Misleh") |
| Título, linha fina | `title`, `custom_excerpt` |
| Crédito da foto | `feature_image_caption`, sem o prefixo "Foto:" |

## Preferências guardadas no navegador

`banner_prefs`: formato, cor da chamada, cor da linha fina, "Leia em", perfil do rodapé e campanha UTM.

## UTM

Padrão: `source=instagram`, `medium=feed`, `content=banner`. O @ do perfil vai em `utm_campaign` (ver [utm.md](../utm.md)).
