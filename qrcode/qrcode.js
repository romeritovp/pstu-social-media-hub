/* Gerador de QR Code de qualquer link. Matérias do Opinião entram pela lista, como atalho.
   UTM opcional (utm_source=qrcode, utm_medium=peça física): liga sozinho para links do site
   e desliga para links de fora; a pessoa pode mudar.
   Desenha o mesmo código em PNG (canvas) e em SVG (vetor, para gráfica). */

import qrcode from '../assets/vendor/qrcode-generator-2.0.4.mjs';
import { $, el, store } from '../assets/js/core/dom.js';
import { createPostBrowser, renderPostSummary, bindUrlPaste, isSiteUrl } from '../assets/js/core/seletor.js';
import { luminance, loadFonts } from '../assets/js/core/canvas.js';
import { COR, EMBLEMA_URL, loadSvg, tint } from '../assets/js/core/marca.js';
import { buildUtm, slugify } from '../assets/js/core/utm.js';
import { copyText, downloadPNG, downloadBlob, safeFilename } from '../assets/js/core/exportar.js';
import { QR_CANAIS, QUEM_KEY } from '../assets/js/core/canais.js';
import { swatches, segmented } from '../assets/js/core/ui.js';

const QUIET = 4;          // margem em módulos exigida pelo padrão QR
const TARGET = 1200;      // largura aproximada do PNG, em px
const LOGO_SHARE = 0.22;  // largura do emblema em relação ao código (com correção de erro H)
const FONT = s => `600 ${s}px Montserrat, "Source Sans 3", sans-serif`;

const CORES = [
  [COR.preto, 'Preto'], [COR.vermelho, 'Vermelho'], [COR.vinho, 'Vinho'],
  [COR.roxo, 'Roxo'], [COR.verde, 'Verde'], [COR.azul, 'Azul'], [COR.grafite, 'Grafite'],
];

const prefs = store.getJSON('qrcode_prefs', {});
const st = {
  post: null,
  uso: QR_CANAIS.find(c => c.id === prefs.uso) || QR_CANAIS[0],
  cor: prefs.cor || COR.preto,
  fundo: prefs.fundo || 'branco',
  emblema: null,          // <img> para o canvas
  emblemaSvg: null,       // { viewBox, paths[] } para o SVG
  link: '',
  geo: null,              // geometria do último desenho (reaproveitada no SVG)
};
const cv = $('#cv'), ctx = cv.getContext('2d');

function savePrefs() {
  store.setJSON('qrcode_prefs', {
    uso: st.uso.id, cor: st.cor, fundo: st.fundo,
    logo: $('#logo').checked, showLegenda: $('#showLegenda').checked, legenda: $('#legenda').value,
  });
}

/* ==========================================================================
   Controles
   ========================================================================== */
function renderUsos() {
  const box = $('#usos');
  for (const c of QR_CANAIS) {
    const b = el('button', { type: 'button', className: 'choice', textContent: c.nome });
    b.dataset.id = c.id;
    b.addEventListener('click', () => { st.uso = c; savePrefs(); syncUsos(); update(); });
    box.append(b);
  }
  syncUsos();
}
function syncUsos() {
  document.querySelectorAll('#usos .choice').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === st.uso.id)));
}

swatches($('#swCor'), { options: CORES, value: st.cor, onChange: v => { st.cor = v; savePrefs(); draw(); } });
segmented($('#fundo'), { value: st.fundo, onChange: v => { st.fundo = v; savePrefs(); draw(); } });

if (prefs.logo === false) $('#logo').checked = false;
if (prefs.showLegenda === false) $('#showLegenda').checked = false;
if (prefs.legenda != null) $('#legenda').value = prefs.legenda;
['#logo', '#showLegenda', '#legenda'].forEach(s => $(s).addEventListener('input', () => { savePrefs(); draw(); }));

$('#quem').value = store.get(QUEM_KEY, store.get('links_quem', ''));
$('#quem').addEventListener('input', () => { store.set(QUEM_KEY, $('#quem').value.trim() || null); update(); });

/* ==========================================================================
   Link: colado (qualquer um) ou matéria da lista
   ========================================================================== */
const URL_HINT = 'Formulário, grupo de WhatsApp, site, vídeo… ou escolha uma matéria na lista.';

function setPost(post) {
  st.post = post;
  $('#utm').checked = isSiteUrl(post.url);   // UTM só faz sentido, por padrão, no site do Opinião
  renderPostSummary($('#summary'), post, 'Nenhum link ainda.');
  update();
}
function choose(post) {
  $('#url').value = '';
  $('#urlHint').textContent = URL_HINT;
  setPost(post);
}
bindUrlPaste({ input: $('#url'), hint: $('#urlHint'), list: $('#list'), onPost: setPost, external: 'ok' });
$('#url').addEventListener('input', () => { if (!$('#url').value.trim()) $('#urlHint').textContent = URL_HINT; });
$('#utm').addEventListener('change', update);

/* ==========================================================================
   Código QR
   ========================================================================== */
function update() {
  const utm = $('#utm').checked, quem = slugify($('#quem').value.replace(/^@+/, ''));
  $('#utmFields').hidden = !utm;
  $('#utmHint').textContent = !st.post || isSiteUrl(st.post.url)
    ? 'Para saber no GA4 do Opinião quantas pessoas chegaram por este QR Code.'
    : 'Este link não é do Opinião: o UTM só serve se o site de destino usar Google Analytics. Na dúvida, deixe desligado.';
  st.link = !st.post ? '' : utm
    ? buildUtm(st.post.url, { source: st.uso.source, medium: st.uso.medium, campaign: quem })
    : st.post.url;
  $('#out').textContent = st.link || 'Nenhum link ainda.';
  ['#copy', '#dlPng', '#dlSvg'].forEach(s => { $(s).disabled = !st.link; });
  draw();
}

/** Monta a matriz e a geometria. Com emblema, usa correção de erro H (aguenta ~30% do código coberto). */
function build() {
  const withLogo = $('#logo').checked;
  const qr = qrcode(0, withLogo ? 'H' : 'M');
  qr.addData(st.link, 'Byte');
  qr.make();
  const n = qr.getModuleCount();
  const m = Math.max(4, Math.ceil(TARGET / (n + 2 * QUIET)));   // módulo inteiro: sem frestas no PNG
  const side = (n + 2 * QUIET) * m;

  // área do emblema: quadrado ímpar de módulos no centro (os módulos ali não são desenhados)
  let logo = null;
  if (withLogo) {
    let L = Math.round(n * LOGO_SHARE); if (L % 2 === 0) L++;
    const start = (n - L) / 2;
    logo = { start, end: start + L, x: (QUIET + start) * m, size: L * m };
  }

  const leg = $('#showLegenda').checked ? $('#legenda').value.trim() : '';
  const fs = Math.round(side * 0.045);
  const textTop = (QUIET + n + 1.5) * m;   // invade só um pouco a margem de baixo
  const baseline = textTop + fs * 0.8;
  const h = leg ? Math.max(side, Math.round(baseline + fs * 0.45 + 2 * m)) : side;

  // trechos escuros por linha, já sem a área do emblema
  const runs = [];
  for (let r = 0; r < n; r++) {
    let c = 0;
    while (c < n) {
      const inLogo = cc => logo && r >= logo.start && r < logo.end && cc >= logo.start && cc < logo.end;
      if (!qr.isDark(r, c) || inLogo(c)) { c++; continue; }
      const c0 = c;
      while (c < n && qr.isDark(r, c) && !inLogo(c)) c++;
      runs.push([r, c0, c - c0]);
    }
  }
  return { n, m, side, w: side, h, runs, logo, leg, fs, baseline };
}

function drawEmpty() {
  st.geo = null;
  cv.width = 1200; cv.height = 1200;
  $('#frame').style.setProperty('--frame-ratio', '1');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 1200, 1200);
  ctx.strokeStyle = '#d6d6d3'; ctx.lineWidth = 8; ctx.setLineDash([28, 20]);
  ctx.strokeRect(200, 200, 800, 800); ctx.setLineDash([]);
  ctx.fillStyle = '#8a8984'; ctx.font = FONT(46); ctx.textAlign = 'center';
  ctx.fillText('Cole um link', 600, 590); ctx.fillText('ou escolha uma matéria', 600, 655);
  ctx.textAlign = 'left';
}

function draw() {
  if (!st.link) return drawEmpty();
  let g;
  try { g = build(); }
  catch (e) {
    console.error(e);
    $('#out').textContent = 'Este link é longo demais para um QR Code.';
    return;
  }
  st.geo = g;
  cv.width = g.w; cv.height = g.h;
  $('#frame').style.setProperty('--frame-ratio', String(g.w / g.h));

  ctx.clearRect(0, 0, g.w, g.h);
  if (st.fundo === 'branco') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, g.w, g.h); }

  ctx.fillStyle = st.cor;
  const o = QUIET * g.m;
  for (const [r, c, len] of g.runs) ctx.fillRect(o + c * g.m, o + r * g.m, len * g.m, g.m);

  if (g.logo && st.emblema) {
    const { x, size } = g.logo, pad = size * 0.1;
    const iw = size - pad * 2, ih = iw * st.emblema.height / st.emblema.width;
    ctx.drawImage(tint(st.emblema, st.cor), x + pad, x + (size - ih) / 2, iw, ih);
  }

  if (g.leg) {
    ctx.font = FONT(g.fs); ctx.fillStyle = st.cor; ctx.textAlign = 'center';
    ctx.fillText(g.leg, g.w / 2, g.baseline, g.w - 2 * o);
    ctx.textAlign = 'left';
  }

  $('#corHint').textContent = luminance(st.cor) > 0.25
    ? 'Atenção: cor clara demais, alguns celulares podem não ler.'
    : 'Cores escuras são lidas com mais facilidade.';
}

/* ---------- SVG (mesma geometria do canvas) ---------- */
const esc = s => s.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

function svg() {
  const g = st.geo, o = QUIET * g.m, parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${g.w} ${g.h}" width="${g.w}" height="${g.h}">`);
  if (st.fundo === 'branco') parts.push(`<rect width="${g.w}" height="${g.h}" fill="#ffffff"/>`);
  const d = g.runs.map(([r, c, len]) => `M${o + c * g.m} ${o + r * g.m}h${len * g.m}v${g.m}h-${len * g.m}z`).join('');
  parts.push(`<path fill="${st.cor}" d="${d}"/>`);
  if (g.logo && st.emblemaSvg) {
    const { x, size } = g.logo, pad = size * 0.1, iw = size - pad * 2;
    const [, , vw, vh] = st.emblemaSvg.viewBox.split(/\s+/).map(Number), ih = iw * vh / vw;
    parts.push(`<svg x="${x + pad}" y="${x + (size - ih) / 2}" width="${iw}" height="${ih}" viewBox="${st.emblemaSvg.viewBox}">`
      + st.emblemaSvg.paths.map(p => `<path fill="${st.cor}" d="${p}"/>`).join('') + '</svg>');
  }
  if (g.leg) {
    parts.push(`<text x="${g.w / 2}" y="${g.baseline}" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-weight="600" font-size="${g.fs}" fill="${st.cor}">${esc(g.leg)}</text>`);
  }
  parts.push('</svg>');
  return parts.join('\n');
}

/* ==========================================================================
   Saída e início
   ========================================================================== */
function filename(ext) {
  const name = st.post?.slug || (st.post ? new URL(st.post.url).hostname.replace(/^www\./, '') : 'link');
  const medium = $('#utm').checked ? `-${st.uso.medium}` : '';
  return `qrcode-${safeFilename(name)}${medium}.${ext}`;
}

$('#dlPng').addEventListener('click', () => { if (st.geo) downloadPNG(cv, filename('png')).catch(e => console.error(e)); });
$('#dlSvg').addEventListener('click', () => { if (st.geo) downloadBlob(svg(), filename('svg'), 'image/svg+xml'); });
$('#copy').addEventListener('click', async () => {
  const b = $('#copy'), ok = await copyText(st.link, $('#out'));
  b.textContent = ok ? 'Copiado!' : 'Selecionado: copie com Ctrl+C';
  setTimeout(() => { b.textContent = 'Copiar link'; }, 1800);
});

async function loadEmblema() {
  const [img, text] = await Promise.all([loadSvg(EMBLEMA_URL, 400), fetch(EMBLEMA_URL).then(r => r.text())]);
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  st.emblema = img;
  st.emblemaSvg = {
    viewBox: doc.documentElement.getAttribute('viewBox'),
    paths: [...doc.querySelectorAll('path')].map(p => p.getAttribute('d')),
  };
}

renderUsos();
update();
loadFonts([FONT(48)]).then(draw);
loadEmblema().then(draw).catch(() => { /* sem emblema: o código continua válido */ });
createPostBrowser({ list: $('#list'), search: $('#q'), tag: $('#tag'), more: $('#more'), onSelect: choose, autoSelectFirst: false });
