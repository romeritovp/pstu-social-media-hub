# CLAUDE.md — Social Media Hub (PSTU)

Ferramentas web para a militância do PSTU gerar peças de redes sociais (stories, banners, carrosséis, QR Codes, links UTM) a partir das matérias do **Opinião Socialista**, servido por um Ghost. Acesso público, sem login.

Documentação completa em [docs/](docs/README.md). Leia `docs/arquitetura.md` antes de mudar a estrutura, `docs/ui.md` antes de mexer na interface e `docs/marca.md` antes de mexer nas cores e layouts das peças geradas.

## Regras inegociáveis

1. **Sem etapa de build.** Nada de npm, bundler, TypeScript, framework ou transpilador. O que está no repositório é o que vai para o servidor por FTP.
2. **Navegador: HTML + CSS + JS puro** (ES2020+, `<script type="module">` permitido). **Servidor: PHP mínimo** (7.4+, com cURL), só para o que o navegador não pode fazer: guardar a chave e contornar CORS das imagens.
3. **Hospedagem-alvo: compartilhada brasileira** (Hostgator, Hostinger). Sem Node, sem processos em background, sem acesso a shell. Sem banco de dados.
4. **Dependências: evitar.** Só quando reescrever for claramente pior (ex.: gerar QR Code, montar ZIP). Quando entrar, a lib vai copiada para `assets/vendor/` com a versão e a licença no nome ou num comentário, e é registrada em `docs/decisoes/`. Nada de CDN obrigatória.
5. **Repositório público.** `config.php` nunca é versionado (está no `.gitignore`). Nenhuma chave, senha ou token em HTML, JS ou docs. Modelo em `config.example.php`.
6. **Fonte única de conteúdo: Ghost do Opinião Socialista**, via Content API (somente leitura), sempre passando pelo proxy PHP. O QR Code aceita qualquer link colado (formulário, grupo, site), mas o navegador só o codifica: o servidor nunca busca link de fora ([0009](docs/decisoes/0009-qrcode-qualquer-link.md)).
7. **Links rastreáveis são só UTM**, sem encurtador e sem banco. Siga a convenção de `docs/utm.md`; canais novos entram em `assets/js/core/canais.js`.

## Estrutura

Hoje: `index.html` (início do Hub, com os 4 cards ativos), `banner/`, `links/` e `qrcode/` (sobre `assets/js/core/`), `story/` (ainda com JS próprio dentro do HTML, a migrar para `assets/js/core/`), `proxy.php`, `assets/`. Pastas fora do git: `debug/` (dumps locais da API) e `.tmp-preview/` (testes).

Alvo (ver `docs/arquitetura.md`): uma base de código, uma URL por ferramenta.

```
index.html            → página inicial do Hub (lista das ferramentas)
story/  banner/  carrossel/  qrcode/  links/   → uma pasta por ferramenta, cada uma com index.html
assets/css/           → CSS global: hub.css importa tokens, reset, base, layout, components, utilities
assets/js/core/       → módulos compartilhados: dom, ghost, seletor, canvas, marca, utm, canais, icones, exportar, ui
assets/vendor/        → libs de terceiros copiadas (hoje só qrcode-generator)
assets/marca/         → logos, fontes auto-hospedadas
api.php               → proxy único (sucessor do proxy.php)
config.php            → segredos, fora do git
```

## Convenções

- Interface, textos, comentários e docs em **português do Brasil**. Nomes de variáveis podem seguir o estilo atual (curtos, em inglês ou português).
- Peças são desenhadas em `<canvas>` no tamanho final (story 1080×1920, feed 1080×1350, quadrado 1080×1080) e exportadas como PNG.
- Imagens do Ghost sempre via `api.php?action=img` (senão o canvas fica "tainted" e não exporta). Use os tamanhos do Ghost (`/content/images/size/wNNN/`).
- O texto das peças é **escolhido pela pessoa** (título, trechos); a ferramenta sugere, não decide.
- Preferências da pessoa (cores, campanha) ficam em `localStorage`, sempre com try/catch.
- **Interface: só com o CSS global** (`docs/ui.md`). Use tokens semânticos e componentes existentes; nada de hex solto, `style=""` ou `!important`. Estilo exclusivo de uma ferramenta vai em `@layer page`. Estado por atributo ARIA, não por classe.
- **Visual sóbrio: a peça é a protagonista.** Interface neutra; vermelho só no selo da marca e nas peças, nunca em botões ou seleção.
- Acessibilidade: alvos de 44px em tela de toque, foco visível, todo controle com rótulo, `type="button"` nos botões, funciona no celular.
- Proxy: validar e sanitizar todo parâmetro, manter a lista de hosts permitidos para imagens, nunca virar proxy aberto.

## Rodar e testar

```sh
cp config.example.php config.php   # e preencha CONTENT_KEY
php -S localhost:8000
# abra http://localhost:8000/ (início), /banner/, /story/, /links/ ou /qrcode/
```

Não há testes automatizados. Para validar uma mudança: abrir a ferramenta, carregar matérias, gerar a peça em cada layout, baixar o PNG e copiar o link UTM. No QR Code, ler o código com a câmera do celular, com e sem emblema. Conferir também no celular (layout empilhado).

## Ao trabalhar neste repositório

- Decisão de arquitetura nova (lib, mudança de estrutura, nova chamada ao servidor) → registre em `docs/decisoes/NNNN-titulo.md`.
- Ferramenta nova ou alterada → atualize `docs/ferramentas/<nome>.md` e o card dela em `index.html` (troque o `<div aria-disabled>` "Em breve" por um `<a>`).
- Componente ou token novo → atualize `docs/ui.md`.
- Mudança de cor, fonte ou layout das peças → atualize `docs/marca.md`.
