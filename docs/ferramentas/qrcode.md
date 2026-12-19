# Gerador de QR Code

**Endereço:** `/qrcode/`. **Saída:** PNG (~1200 px) e SVG (vetor, para gráfica) de **qualquer link**, com UTM opcional ([decisão 0009](../decisoes/0009-qrcode-qualquer-link.md)).

## Uso

1. **Link:** cole qualquer endereço (formulário, grupo de WhatsApp, site, vídeo). Sem `https://` funciona. Ou escolha uma matéria na lista, que vira o link. Nada vem escolhido: até haver link, a prévia mostra um espaço vazio e os botões de baixar ficam desativados.
2. **Rastreamento:** "Adicionar UTM ao link" liga sozinho para links do Opinião e desliga para os de fora (a pessoa pode mudar). Ligado, aparecem:
   - **Onde vai usar?** Cartaz, Panfleto, Jornal impresso, Faixa, Adesivo, Telão ou slide → `utm_source=qrcode`, `utm_medium=<peça>`.
   - **Quem está compartilhando?** Vira `utm_campaign`. É o mesmo valor da ferramenta de links (`hub_quem`, guardado no navegador).
3. **Aparência:** cor (só tons escuros na paleta; cor clara digitada gera aviso), fundo branco ou transparente, emblema do Opinião no centro, legenda (padrão: "Aponte a câmera do celular").
4. Baixar **PNG** ou **SVG**.

## Detalhes técnicos

- Link colado: `parseUrl` em `seletor.js` (aceita só `http`/`https`). O link de fora nunca passa pelo servidor.
- Nome do arquivo: `qrcode-<slug da matéria ou domínio>[-<peça>].png|svg`.
- Matriz gerada pela biblioteca `qrcode-generator` ([decisão 0008](../decisoes/0008-qrcode-generator.md)); desenho próprio em canvas e SVG, com a **mesma geometria** nos dois.
- Margem de 4 módulos (exigência do padrão). Módulo em px inteiro, para não haver frestas no PNG.
- Emblema: quadrado de ~22% da largura, com número ímpar de módulos, no centro; os módulos embaixo dele não são desenhados. Com emblema, correção de erro **H**; sem, **M**.
- A legenda fica abaixo do código e invade só 1,5 módulo da margem.
- O SVG usa um único `<path>` para os módulos (trechos por linha), o emblema como vetor e a legenda como `<text>` em Montserrat (a gráfica pode trocar pela fonte padrão se não tiver a Montserrat).

## Preferências guardadas no navegador

`qrcode_prefs`: uso, cor, fundo, emblema, legenda. `hub_quem`: quem compartilha.
