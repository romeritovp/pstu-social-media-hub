# Identidade visual

> **Em construção.** Não existe manual de marca oficial. Este documento é o manual, definido aos poucos. Até ser revisado, vale o que está abaixo, extraído do gerador de stories.

## Cores

| Nome | Hex | Uso |
|---|---|---|
| Vermelho | `#d71920` | Cor principal, selo do logo, destaques |
| Vinho | `#7a0e13` | Variação escura do vermelho |
| Preto | `#111111` | Texto, fundos |
| Grafite | `#2b2b2b` | Fundos escuros alternativos |
| Branco | `#ffffff` | Fundos, texto sobre cor |
| Amarelo | `#ffc72c` | Destaque pontual |
| Azul | `#1f4e79` | Editorias / temas |
| Verde | `#1e7a3c` | Meio ambiente |
| Roxo | `#6a2c91` | Mulheres |

Texto sobre cor: branco se a luminância do fundo for ≤ 0,4, senão `#111111` (função `onColor`).

## Tipografia

- **Oswald** 500/700, caixa alta: títulos, chapéus, selo.
- **Source Sans 3** 400/600/700: textos corridos, interface.

Hoje vêm do Google Fonts. **Em aberto:** auto-hospedar em `assets/marca/fontes/` (não depende de terceiros, evita envio de IP ao Google).

## Editorias (peças de feed)

Cores amostradas dos banners publicados. Definidas em `assets/js/core/marca.js` (`COR`, `EDITORIAS`).

| Editoria | Cor |
|---|---|
| brasil, internacional, solidariedade, trabalhadores, cultura (padrão) | `#b62d25` |
| mulheres | `#524386` |
| palestina | `#2a5e47` |

O vermelho de editoria (`#b62d25`) é mais fechado que o vermelho do logo (`#d71920`). **Em aberto:** confirmar se os dois devem coexistir.

## Fontes das peças

| Fonte | Uso |
|---|---|
| Oswald 700 | Títulos, chapéus, chamadas (stories e banners) |
| Source Sans 3 | Linha fina e chamada do story |
| Source Serif 4 | `/editoria` na aba e linha fina do banner |
| Montserrat 500/600 | Rodapé e pílula do autor do banner |

## Identidade do Hub

O próprio Hub tem identidade separada da do jornal:

- **Ícone:** `assets/marca/hub-icone.svg` (quadrado com degradê vermelho `#ad0025 → #f00000 → #f03800` e a forma branca). Usado no favicon, na barra do topo e no título da página inicial.
- **Imagem de compartilhamento (OG):** `assets/img/og.jpg`, 1200×630, para a página inicial.
- **Capas das ferramentas:** `assets/img/home/<ferramenta>.jpg`, 800×600. São as capas dos cards da página inicial e também a imagem OG da página de cada ferramenta.

## Logo do jornal

`assets/marca/os_logo.svg` (Opinião Socialista). O emblema circular sozinho ("O" com a faixa SOCIALISTA) está em `assets/marca/os_emblema.svg`, usado na pílula do autor. Pode ser usado na cor original ou tingido de uma cor sólida. Fica num selo centralizado no topo. Sem o arquivo, cai para o texto "OPINIÃO SOCIALISTA" em Oswald 700.

## Formatos

| Peça | Tamanho | Áreas seguras |
|---|---|---|
| Story | 1080×1920 | 13% topo e 13% base cobertos pela interface do Instagram |
| Feed retrato | 1080×1350 | Aba no topo; texto nunca acima de 42% da altura |
| Feed quadrado | 1080×1080 | — |

## Em aberto (definir juntos)

- [ ] Paleta oficial: quais cores são da marca e quais são por editoria/tema.
- [ ] Logo do PSTU além do logo do jornal? Quando usar cada um.
- [ ] Hierarquia tipográfica: tamanhos mínimos de título e texto por formato.
- [ ] Regras do chapéu (badge) e da assinatura (URL do site, @ do perfil).
- [x] Banner: foto na largura, fundindo num fundo preto (padrão) ou branco.
- [ ] Tratamento de foto: duotone, preto e branco.
