# Links rastreáveis

**Endereço:** `/links/`. **Saída:** link da matéria com UTM, mensagem pronta e atalho para abrir a rede.

Feito para ser usado sem explicação, em 4 passos numerados:

1. **Qual matéria?** Escolhida na lista ao lado (a mais recente já vem escolhida) ou colando o link de qualquer matéria. UTMs que já estejam no link colado são removidas; outros parâmetros ficam. Link de outro site é aceito, com aviso.
2. **Onde você vai compartilhar?** Botões agrupados por rede. Cada botão define `utm_source` + `utm_medium` (tabela em [utm.md](../utm.md)). A escolha fica guardada.
3. **Quem está compartilhando?** O @ ou o nome do núcleo, vira `utm_campaign` (normalizado: `@PSTU.SP` → `pstu.sp`). Fica guardado. É opcional, mas sem ele não dá para saber quem compartilhou.
4. **Seu link.** Botão "Copiar link" e, conforme o canal:
   - **Abrir na rede** já com o link: WhatsApp, Telegram, Facebook, X, e-mail.
   - **Compartilhar…** (menu nativo do celular) quando a rede não tem atalho.
   - **Mensagem pronta** (título em *negrito* no WhatsApp, linha fina e link), editável. Se a pessoa editar a mensagem e depois trocar de canal, só o link é trocado e o texto dela fica.
   - **Dica** de onde colar (ex.: sticker "Link" no story, "Editar perfil → Links" na bio).

## Canais

Definidos em `assets/js/core/canais.js` (também usados pelo futuro gerador de QR Code). Para criar um canal: acrescente lá e na tabela de [utm.md](../utm.md).

## Preferências guardadas no navegador

`links_canal` (último canal) e `links_quem` (quem compartilha).
