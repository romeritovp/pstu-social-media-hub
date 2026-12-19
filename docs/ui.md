# Interface (CSS global)

Todo o estilo da aplicação sai de `assets/css/`. Cada página carrega **um** arquivo:

```html
<link rel="stylesheet" href="assets/css/hub.css">
```

Este documento trata da **interface do Hub** (telas, botões, formulários). As cores e fontes **das peças geradas** (stories, banners) estão em [marca.md](marca.md).

## Princípio visual

**A peça gerada é a protagonista; a interface fica em silêncio.**

- Interface **neutra**: cinzas quentes, quase sem bordas, sem sombras pesadas. Colunas laterais encostadas na tela, sem caixas flutuantes.
- **Vermelho fora da interface.** Ele aparece só no ícone do Hub (`assets/marca/hub-icone.svg`, na barra do topo, no título da página inicial e no favicon, via token `--brand-icon`) e nas peças. Botões, seleção e foco não são vermelhos.
- **Ação principal neutra e invertida** (escura no tema claro, clara no escuro). Uma por área.
- **Seleção = fundo um tom acima**, não cor.
- **Tipografia contida:** uma família na interface (Source Sans 3), sem caixa alta, base de 14px, hierarquia por peso. Oswald é das peças, não da interface.
- Foco do teclado em azul (`--color-focus`), a única cor "funcional" da interface.

## Arquivos e camadas

O CSS usa `@layer`. A ordem das camadas decide quem vence, não a especificidade dos seletores. Por isso não há guerra de `!important`.

| Camada | Arquivo | O que contém |
|---|---|---|
| `tokens` | `tokens.css` | Variáveis: cores, tipos, espaços, raios, sombras, movimento |
| `reset` | `reset.css` | Normalização mínima entre navegadores |
| `base` | `base.css` | Elementos HTML puros: `body`, títulos, links, foco, campos de formulário |
| `layout` | `layout.css` | Casca (`.app`, `.topbar`), grade de trabalho (`.workspace`), colunas (`.pane`), primitivas (`.stack`, `.cluster`, `.split`) |
| `components` | `components.css` | Peças reutilizáveis (lista abaixo) |
| `utilities` | `utilities.css` | Classes de uma propriedade só (`.visually-hidden`, `.self-start`, `.only-mobile`) |
| `page` | `<style>` da página | O que só existe naquela ferramenta (ex.: a moldura do story) |

Estilos exclusivos de uma página vão num `<style>` com `@layer page { … }`. Quando a página virar pasta própria (`story/`), esse bloco vira `story/story.css`.

## Tokens

Três níveis:

1. **Primitivos** (`--red-600`, `--gray-200`): a paleta crua. **Não usar em componentes.**
2. **Semânticos** (`--color-surface`, `--space-4`, `--text-sm`): o que componentes e páginas usam.
3. **De componente** (`--btn-bg`, `--swatch-size`): declarados dentro do componente, para criar variantes só trocando a variável.

Principais semânticos:

| Grupo | Tokens |
|---|---|
| Cor | `--color-bg`, `--color-pane`, `--color-surface`, `--color-surface-raised`, `--color-surface-hover`, `--color-surface-active`, `--color-surface-sunken`, `--color-field`, `--color-text`, `--color-text-muted`, `--color-text-faint`, `--color-border`, `--color-border-strong`, `--color-primary`, `--color-primary-hover`, `--color-on-primary`, `--color-brand`, `--color-danger`, `--color-focus`, `--color-overlay` |
| Tipo | `--font-body` (Source Sans 3, interface), `--font-display` (Oswald, só peças), `--font-mono`; `--text-xs` 12 → `--text-2xl` 24, base `--text-md` 14; `--leading-*`; `--weight-*` |
| Espaço | `--space-1` (4px) … `--space-10` (40px), base 4px |
| Forma | `--radius-sm` 6, `--radius-md` 10, `--radius-lg` 14, `--radius-full`; `--shadow-sm/md/lg` |
| Controle | `--control-h` 36px (44px em tela de toque), `--control-h-sm` 28px (36px no toque), `--field-font` 14px (16px no toque), `--focus-ring` |
| Movimento | `--duration-fast`, `--duration-base`, `--ease-out` (vão a 0 com movimento reduzido) |
| Layout | `--topbar-h`, `--sidebar-w`, `--controls-w` |

**Tema claro/escuro:** as cores semânticas usam `light-dark()` e seguem o sistema. Para forçar um tema: `<html data-theme="light">` ou `"dark"`.

## Componentes

Nomes em BEM simplificado: `.bloco`, `.bloco__parte`, `.bloco--variante`. **Estado vem de atributos** (`aria-pressed`, `aria-invalid`, `:disabled`, `hidden`), nunca de classes como `.active`. Assim, o estilo e a acessibilidade não se desencontram.

| Componente | Uso |
|---|---|
| `.app`, `.topbar` + `__brand` `__sep` `__title` `__desc` | Casca das ferramentas e barra do topo (em `layout.css`) |
| `.page` + `__header` `__title` `__lead` `__footer` | Página de conteúdo com coluna central, ex.: início do Hub (em `layout.css`) |
| `.tool-grid`, `.tool-card` + `__media` `__placeholder` `__body` `__title` `__go` `__desc` `__meta` | Cards das ferramentas com capa 4:3 (amplia 5% no hover); `aria-disabled="true"` para "Em breve". Capas em `assets/img/home/` |
| `.tag` | Selo pequeno de estado ("Em breve") |
| `.workspace--two` + `__main`, `.flow` | Ferramenta sem peça visual: lista \| conteúdo em coluna de leitura (em `layout.css`) |
| `.steps`, `.step` + `__title` `__num` `__body` | Passos numerados de um fluxo |
| `.choices`, `.choice-group` + `__label` `__options`, `.choice` | Muitas opções agrupadas (ex.: canais por rede); seleção com `aria-pressed` |
| `.post-summary` (+ `--empty`) + `__img` `__title` `__meta` | Resumo estático da matéria escolhida |
| `.output--lg` | Saída em destaque (resultado principal da tela) |
| `.workspace` + `__browse` `__stage` `__controls`, `.pane`, `.pane--flush` | Área de 3 colunas; no desktop cada coluna rola sozinha (em `layout.css`) |
| `.btn` + `--primary` `--ghost` `--sm` `--block` | Botões. **Uma** ação primária por área |
| `.panel`, `.panel__title` | Caixa de conteúdo dentro da área principal |
| `.section` (`<details>`) + `__summary` `__title` `__body` | Grupo recolhível de ajustes |
| `.field` + `__head` `__label` `__hint` | Rótulo + controle + dica |
| `.check` | Checkbox/rádio com texto |
| `.input-prefix` + `__symbol` | Campo com prefixo fixo (`@perfil`) |
| `.segmented` | Escolha única entre 2 a 4 opções (botões com `aria-pressed`) |
| `.swatches`, `.swatch` + `--label` `--custom` | Amostras de cor; cor via `--swatch-color` |
| `.post-list`, `.post-card` + `__img` `__body` `__title` `__meta` | Lista de matérias |
| `.notice`, `.notice--error` | Mensagem inline (carregando, vazio, erro) |
| `.output` | Texto copiável (links) |
| `.dialog` + `__body` `__title` `__actions` | Modal com `<dialog>` |
| `.stage` + `__frame` `__toolbar` `__actions` | Palco da peça: canvas com proporção `--frame-ratio` (largura/altura) e ações |

### Exemplo

```html
<details class="section" open>
  <summary class="section__summary"><h2 class="section__title">Título</h2></summary>
  <div class="section__body">
    <div class="field">
      <label class="field__label" for="titulo">Texto</label>
      <textarea id="titulo"></textarea>
      <p class="field__hint">Dica curta.</p>
    </div>
    <button type="button" class="btn btn--primary btn--block">Aplicar</button>
  </div>
</details>
```

## Regras de UI/UX

- **Acessibilidade:** foco sempre visível (`:focus-visible`); todo controle tem `<label>`; grupos sem `<label>` (amostras, segmentado) usam `role="group"` + `aria-labelledby`; botões sempre com `type="button"` fora de formulário.
- **Alvo de toque:** com mouse, controles de 36px (compactos 28px); em tela de toque (`pointer: coarse`), 44px (compactos 36px) e campos com 16px, para o iOS não dar zoom.
- **Movimento:** transições curtas, desligadas com `prefers-reduced-motion`.
- **Responsivo:** 3 colunas acima de 1100px, cada uma com rolagem própria; 2 colunas até 700px; 1 coluna abaixo (peça → ajustes → lista), com rolagem da página.
- **Textos da interface** em português, curtos, no imperativo ("Baixar PNG", "Copiar link").

## Como estender

1. Precisa de uma cor, espaço ou tamanho? **Use um token existente.** Se nenhum servir, crie um **semântico** em `tokens.css`, e não um valor solto.
2. Algo que vai aparecer em mais de uma ferramenta → componente em `components.css`, documentado na tabela acima.
3. Algo só de uma ferramenta → `@layer page` na própria página.
4. Nunca: cor em hex dentro de componente, `style=""` no HTML, `!important` (exceto em `reset` e `utilities`).
