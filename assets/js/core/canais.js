/* Canais de compartilhamento pré-definidos: cada um vira um par utm_source + utm_medium.
   Convenção em docs/utm.md. Para criar um canal, acrescente aqui e documente lá. */

/*
  grupo   rótulo da linha na interface
  nome    texto do botão
  source  utm_source (a rede)
  medium  utm_medium (o formato dentro da rede)
  share   como abrir a rede já com o link: whatsapp | telegram | facebook | x | email (opcional)
  msg     true: mostra uma mensagem pronta para copiar
  dica    instrução curta de onde colar
*/
export const CANAIS = [
  { id: 'wa-mensagem', grupo: 'WhatsApp', nome: 'Mensagem', source: 'whatsapp', medium: 'mensagem', share: 'whatsapp', msg: true,
    dica: 'Para mandar a uma pessoa ou numa lista de transmissão.' },
  { id: 'wa-grupo', grupo: 'WhatsApp', nome: 'Grupo', source: 'whatsapp', medium: 'grupo', share: 'whatsapp', msg: true,
    dica: 'Para mandar nos grupos de WhatsApp.' },
  { id: 'wa-status', grupo: 'WhatsApp', nome: 'Status', source: 'whatsapp', medium: 'status',
    dica: 'Crie um status de texto e cole o link.' },
  { id: 'wa-canal', grupo: 'WhatsApp', nome: 'Canal', source: 'whatsapp', medium: 'canal', msg: true,
    dica: 'Cole a mensagem no canal.' },

  { id: 'ig-story', grupo: 'Instagram', nome: 'Story', source: 'instagram', medium: 'story',
    dica: 'No story, toque no ícone de figurinhas, escolha "Link" e cole.' },
  { id: 'ig-bio', grupo: 'Instagram', nome: 'Link na bio', source: 'instagram', medium: 'bio',
    dica: 'Em "Editar perfil", vá em "Links" e cole.' },
  { id: 'ig-direct', grupo: 'Instagram', nome: 'Direct', source: 'instagram', medium: 'direct', msg: true,
    dica: 'Cole na conversa do Direct.' },

  { id: 'fb-post', grupo: 'Facebook', nome: 'Post no perfil', source: 'facebook', medium: 'post', share: 'facebook',
    dica: 'O Facebook monta a prévia da matéria sozinho.' },
  { id: 'fb-grupo', grupo: 'Facebook', nome: 'Grupo', source: 'facebook', medium: 'grupo', share: 'facebook',
    dica: 'No compartilhamento, escolha "Compartilhar em um grupo".' },

  { id: 'telegram', grupo: 'Outras', nome: 'Telegram', source: 'telegram', medium: 'mensagem', share: 'telegram', msg: true,
    dica: 'Abre o Telegram para você escolher a conversa.' },
  { id: 'x', grupo: 'Outras', nome: 'X (Twitter)', source: 'x', medium: 'post', share: 'x',
    dica: 'Abre o X com o título e o link.' },
  { id: 'tiktok-bio', grupo: 'Outras', nome: 'TikTok (bio)', source: 'tiktok', medium: 'bio',
    dica: 'Em "Editar perfil", cole no campo Site.' },
  { id: 'email', grupo: 'Outras', nome: 'E-mail', source: 'email', medium: 'email', share: 'email', msg: true,
    dica: 'Abre seu programa de e-mail com a mensagem pronta.' },
];

export const canalById = id => CANAIS.find(c => c.id === id) || null;

/** Texto pronto para a mensagem. WhatsApp usa *negrito*. */
export function mensagem(canal, { title = '', excerpt = '', link }) {
  const t = title && canal.source === 'whatsapp' ? `*${title}*` : title;
  return [t, excerpt, link && (title ? `Leia: ${link}` : link)].filter(Boolean).join('\n\n');
}

/** Endereço que abre a rede já com o link (ou null, se a rede não permite). */
export function shareUrl(canal, { title = '', link, text }) {
  const e = encodeURIComponent;
  switch (canal.share) {
    case 'whatsapp': return `https://wa.me/?text=${e(text || link)}`;
    case 'telegram': return `https://t.me/share/url?url=${e(link)}&text=${e(title)}`;
    case 'facebook': return `https://www.facebook.com/sharer/sharer.php?u=${e(link)}`;
    case 'x':        return `https://twitter.com/intent/tweet?url=${e(link)}&text=${e(title)}`;
    case 'email':    return `mailto:?subject=${e(title)}&body=${e(text || link)}`;
    default:         return null;
  }
}

export const SHARE_LABEL = {
  whatsapp: 'Abrir no WhatsApp',
  telegram: 'Abrir no Telegram',
  facebook: 'Compartilhar no Facebook',
  x: 'Abrir no X',
  email: 'Abrir no e-mail',
};

/* Onde o QR Code vai ser usado: utm_source = qrcode, utm_medium = a peça física. */
export const QR_CANAIS = [
  { id: 'qr-cartaz',   nome: 'Cartaz',          source: 'qrcode', medium: 'cartaz' },
  { id: 'qr-panfleto', nome: 'Panfleto',        source: 'qrcode', medium: 'panfleto' },
  { id: 'qr-jornal',   nome: 'Jornal impresso', source: 'qrcode', medium: 'jornal' },
  { id: 'qr-faixa',    nome: 'Faixa',           source: 'qrcode', medium: 'faixa' },
  { id: 'qr-adesivo',  nome: 'Adesivo',         source: 'qrcode', medium: 'adesivo' },
  { id: 'qr-telao',    nome: 'Telão ou slide',  source: 'qrcode', medium: 'telao' },
];

/** Quem compartilha: guardado uma vez, usado por todas as ferramentas. */
export const QUEM_KEY = 'hub_quem';
