# Gerador de Story

**Endereço:** `/story/` (`story/index.html`; o JS ainda está dentro do HTML). **Saída:** PNG 1080×1920 e link UTM.

## Fluxo

1. Lista as matérias mais recentes (busca por título e filtro por slug de tag; 18 por página).
2. A pessoa escolhe a matéria; título, chapéu e foto são preenchidos.
3. Escolhe o layout e ajusta textos e cores.
4. Baixa o PNG e copia o link: o modal pede o @ do perfil, que vai para `utm_campaign`.

## Layouts

| Layout | Descrição | Cor de fundo controla |
|---|---|---|
| Foto cheia | Foto ocupando tudo, degradê com texto por cima | Cor do degradê |
| Manchete | Foto em cima, bloco de texto embaixo (padrão) | Bloco abaixo da foto |
| Jornal | Fundo liso, estilo página de jornal | Fundo da página |

Cada layout guarda as próprias cores (fundo, badge, logo, selo) em `localStorage` (`os_colors`), com botão para restaurar o padrão.

## Detalhes

- Guias de área segura do Instagram (13% topo e base, posição sugerida do sticker de link).
- UTM padrão: `source=instagram`, `medium=story`, `content=layout-<nome>`.
- Logo carregado de `os_logo.svg`, tingido via canvas (`source-in`).
