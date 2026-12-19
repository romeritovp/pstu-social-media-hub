/* Utilitários de desenho em <canvas>: cor, texto, imagem. */

/* ---------- Cor ---------- */
export function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
}
export function rgba(hex, a) { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; }

export function luminance(hex) {
  const c = rgb(hex).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

/** Cor de texto legível sobre um fundo. */
export const onColor = hex => luminance(hex) > 0.4 ? '#111111' : '#ffffff';

/** Mistura duas cores hex. t = 0 → a, t = 1 → b. */
export function mix(a, b, t) {
  const A = rgb(a), B = rgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/* ---------- Texto ---------- */

/** Quebra o texto em linhas que cabem em maxW, com a fonte atual do contexto. */
export function wrap(ctx, text, maxW) {
  const words = text.split(/\s+/).filter(Boolean), lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** Corta as linhas em max, terminando com reticências. */
export function clampLines(lines, max) {
  if (lines.length <= max) return lines;
  const out = lines.slice(0, max);
  out[max - 1] = out[max - 1].replace(/[\s,;:.]*$/, '') + '…';
  return out;
}

/* ---------- Imagem ---------- */

/**
 * Desenha a imagem cobrindo a caixa (como object-fit: cover).
 * posX/posY: 0–100 (enquadramento); zoom: 1 = sem zoom.
 */
export function drawCover(ctx, img, x, y, w, h, { posX = 50, posY = 50, zoom = 1 } = {}) {
  const sc = Math.max(w / img.width, h / img.height) * zoom;
  const dw = img.width * sc, dh = img.height * sc;
  const dx = x + (w - dw) * (posX / 100), dy = y + (h - dh) * (posY / 100);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

/** Garante que as fontes da peça estão carregadas antes de desenhar. */
export function loadFonts(specs) {
  return Promise.all(specs.map(s => document.fonts.load(s))).catch(() => {});
}
