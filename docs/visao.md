# Visão

## O que é

Um conjunto de ferramentas web para a militância do PSTU transformar matérias do **Opinião Socialista** em peças prontas para redes sociais, em poucos cliques, sem precisar de designer nem de programa de edição.

## Para quem

Militantes e núcleos que divulgam o jornal nas próprias redes (Instagram, Facebook, WhatsApp). Pessoas com pouco tempo, muitas vezes no celular.

## Princípios

- **Acesso público**, sem cadastro nem login.
- **A matéria é o ponto de partida**: escolhe a matéria, a ferramenta já traz título, imagem e link.
- **A pessoa escolhe o texto**: a ferramenta sugere, não decide o recorte político.
- **Peça com a marca, sempre**: logo, cores e tipografia consistentes, sem precisar pensar nisso.
- **Todo link é rastreável** por UTM, para saber quais perfis e formatos trazem leitores.
- **Simples de hospedar**: roda em qualquer hospedagem compartilhada.

## Ferramentas

| Ferramenta | Formato | Situação |
|---|---|---|
| Banner / post de feed | PNG 1080×1350 e 1080×1080 | Pronto (`/banner/`) |
| Story | PNG 1080×1920 + link UTM | Pronto (`/story/`), JS a migrar para os módulos comuns |
| Links rastreáveis | Link UTM por rede + mensagem pronta | Pronto (`/links/`) |
| QR Code | PNG/SVG de qualquer link, UTM opcional | Pronto (`/qrcode/`) |
| Carrossel | Vários PNG 1080×1350 (ZIP) | Planejado |

## Fora do escopo (por ora)

- Encurtador de links próprio e contagem de cliques no Hub (a métrica fica no GA4).
- Publicar direto nas redes.
- Contas de usuário, histórico de peças.
- Outras fontes de conteúdo além do Opinião Socialista (o QR Code aceita qualquer link, mas só para codificar).
