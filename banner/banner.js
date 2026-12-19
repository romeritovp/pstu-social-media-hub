/* Gerador de Banners: post de feed (1080×1350 ou 1080×1080) a partir de uma matéria.
   Estilo dos banners do Opinião Socialista: foto na largura da peça, presa no topo, fundindo-se
   num fundo sólido (preto ou branco); aba com logo + /editoria, pílula de autor ou chamada,
   título em caixa alta, linha fina serifada e rodapé. */

import { $, store } from '../assets/js/core/dom.js';
import { createPostBrowser } from '../assets/js/core/seletor.js';
import { loadFeatureImage, loadImg, mainTag, authorName, plainText } from '../assets/js/core/ghost.js';
import { mix, rgba, onColor, wrap, clampLines, loadFonts } from '../assets/js/core/canvas.js';
import { COR, PALETA, EDITORIAS, LOGO_URL, EMBLEMA_URL, loadSvg, tint, editoriaFromTag, editoriaByName } from '../assets/js/core/marca.js';
import { buildUtm } from '../assets/js/core/utm.js';
import { downloadPNG, safeFilename } from '../assets/js/core/exportar.js';
import { swatches, segmented, linkDialog } from '../assets/js/core/ui.js';

/* ---------- Medidas da peça (px no tamanho final) ---------- */
const W = 1080;
const FORMATOS = { retrato: 1350, quadrado: 1080 };
const M = {
  margin: 60,          // margem lateral do rodapé
  titleMaxW: 940,
  finaMaxW: 900,
  tabH: 92, tabPadX: 44, tabRadius: 28, logoH: 46, tabLabel: 58,
  badgeGap: 30,        // entre pílula/chamada e título
  finaGap: 32,         // entre título e linha fina
  footerSize: 27, footerBottom: 52,
  titleMin: 52, titleMaxAuto: 116, titleMaxLines: 4,
};
/* Fundo da peça e cores do texto que vão sobre ele */
const FUNDOS = {
  preto:  { bg: '#0d0d0d', text: '#ffffff', fina: 'rgba(255,255,255,0.92)', foot: 'rgba(255,255,255,0.9)', toward: '#ffffff', tomMix: 0.62 },
  branco: { bg: '#ffffff', text: '#111111', fina: 'rgba(17,17,17,0.88)',    foot: 'rgba(17,17,17,0.85)',  toward: '#000000', tomMix: 0.2 },
};
const FONT = {
  titulo: s => `700 ${s}px Oswald`,
  serif: s => `400 ${s}px "Source Serif 4"`,
  sans: (s, w = 500) => `${w} ${s}px Montserrat`,
};

const cv = $('#cv'), ctx = cv.getContext('2d');
const prefs = store.getJSON('banner_prefs', {});
const st = {
  post: null, img: null, logo: null, emblema: null,
  formato: prefs.formato || 'retrato',
  edCor: COR.vermelho,
  chCor: prefs.chCor || COR.vermelho,
  badge: 'autor',
  finaCor: prefs.finaCor || 'branco',
  fundo: FUNDOS[prefs.fundo] ? prefs.fundo : 'preto',
};
const F_ = () => FUNDOS[st.fundo];

function savePrefs() {
  store.setJSON('banner_prefs', {
    formato: st.formato, chCor: st.chCor, finaCor: st.finaCor, fundo: st.fundo,
    showSite: $('#showSite').checked, perfil: $('#perfil').value, camp: $('#camp').value,
  });
}

/* ==========================================================================
   Controles
   ========================================================================== */
segmented($('#format'), { value: st.formato, onChange: v => { st.formato = v; savePrefs(); resize(); draw(); } });

const edSwatches = swatches($('#swEd'), { options: PALETA, value: st.edCor, onChange: v => { st.edCor = v; draw(); } });
swatches($('#swCh'), { options: PALETA, value: st.chCor, onChange: v => { st.chCor = v; savePrefs(); draw(); } });
const badgeSeg = segmented($('#badgeMode'), { value: st.badge, onChange: v => { st.badge = v; syncBadge(); draw(); } });
segmented($('#finaCor'), { value: st.finaCor, onChange: v => { st.finaCor = v; savePrefs(); draw(); } });
segmented($('#fundo'), { value: st.fundo, onChange: v => { st.fundo = v; savePrefs(); draw(); } });

$('#editorias').append(...EDITORIAS.map(e => Object.assign(document.createElement('option'), { value: e.nome })));

function setEdColor(c) { st.edCor = c; edSwatches.set(c); }

function syncBadge() {
  $('#fAutor').hidden = st.badge !== 'autor';
  $('#fChamada').hidden = $('#fChamadaCor').hidden = st.badge !== 'chamada';
}

$('#editoria').addEventListener('input', e => { const ed = editoriaByName(e.target.value); if (ed) setEdColor(ed.cor); });
$('.workspace__controls').addEventListener('input', () => { draw(); link(); });
['#showSite', '#perfil', '#camp'].forEach(s => $(s).addEventListener('change', savePrefs));

$('#upPhoto').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  try { st.img = await loadImg(URL.createObjectURL(f)); draw(); } catch { /* arquivo inválido */ }
});

if (prefs.showSite === false) $('#showSite').checked = false;
if (prefs.perfil) $('#perfil').value = prefs.perfil;
if (prefs.camp) $('#camp').value = prefs.camp;

/* ==========================================================================
   Matéria escolhida
   ========================================================================== */
async function choose(post) {
  st.post = post;
  const ed = editoriaFromTag(mainTag(post));
  $('#editoria').value = ed.nome;
  setEdColor(ed.cor);
  $('#autor').value = authorName(post);
  if (st.badge === 'chamada' && !$('#chamada').value) { st.badge = 'autor'; badgeSeg.set('autor'); syncBadge(); }
  $('#titulo').value = post.title;
  $('#fina').value = post.custom_excerpt || '';
  $('#showFina').checked = !!post.custom_excerpt;
  $('#credito').value = creditFrom(plainText(post.feature_image_caption));
  $('#px').value = 50; $('#py').value = 30; $('#zoom').value = 100; $('#upPhoto').value = '';
  st.img = null;
  draw(); link();
  const img = await loadFeatureImage(post);
  if (st.post === post) { st.img = img; draw(); }
}

/** Da legenda da foto, só o crédito: o que vem depois do último "Foto"/"Imagem"/"Crédito".
    "Novo primeiro-ministro, Gadi Eisenkot Foto Elad Malka" → "Elad Malka". Sem marcador, a legenda toda. */
function creditFrom(caption) {
  const m = caption.match(/^.*\b(?:fotos?|imagem|cr[ée]dito)\b\s*[:\-–]?\s*(.+)$/is);
  return (m ? m[1] : caption).trim().slice(0, 48);
}

/* ==========================================================================
   Desenho
   ========================================================================== */
const val = s => $(s).value.trim();
const num = s => +$(s).value;

function resize() {
  cv.width = W;
  cv.height = FORMATOS[st.formato];
  $('#frame').style.setProperty('--frame-ratio', String(W / cv.height));
}

/* ---------- Título: [colchetes] marcam o destaque ---------- */
function parseTitle(text) {
  // group muda a cada abertura/fechamento: cada trecho destacado começa numa linha nova
  const words = [];
  let hl = false, group = 0;
  for (const part of text.split(/([[\]])/)) {
    if (part === '[') { hl = true; group++; continue; }
    if (part === ']') { hl = false; group++; continue; }
    for (const t of part.split(/\s+/).filter(Boolean)) words.push({ t: t.toLocaleUpperCase('pt-BR'), hl, group });
  }
  return words;
}

function layoutTitle(words, size) {
  ctx.font = FONT.titulo(size);
  const sp = ctx.measureText(' ').width, lines = [];
  let cur = [], curW = 0;
  for (const w of words) {
    const ww = ctx.measureText(w.t).width, add = cur.length ? sp + ww : ww;
    const newGroup = cur.length && cur[cur.length - 1].group !== w.group && (w.hl || cur[cur.length - 1].hl);
    if (cur.length && (newGroup || curW + add > M.titleMaxW)) { lines.push({ words: cur, w: curW }); cur = [{ ...w, w: ww }]; curW = ww; }
    else { cur.push({ ...w, w: ww }); curW += add; }
  }
  if (cur.length) lines.push({ words: cur, w: curW });
  const lh = words.some(w => w.hl) ? 1.24 : 1.04;
  return { size, lh, sp, lines, h: lines.length * size * lh, fits: lines.every(l => l.w <= M.titleMaxW) };
}

/** Maior título que cabe em avail. No modo manual, parte do tamanho pedido. */
function fitTitle(words, avail) {
  const auto = $('#tAuto').checked, want = num('#tSize');
  const start = auto ? M.titleMaxAuto : want, maxLines = auto ? M.titleMaxLines : 8;
  for (let s = start; s >= M.titleMin; s -= 2) {
    const T = layoutTitle(words, s);
    if (T.fits && T.lines.length <= maxLines && T.h <= avail) return T;
  }
  return null;
}

function drawTitle(T, top) {
  ctx.font = FONT.titulo(T.size);
  const cap = ctx.measureText('H').actualBoundingBoxAscent;
  const padY = T.size * 0.15, padX = T.size * 0.2;
  T.lines.forEach((line, i) => {
    const base = top + i * T.size * T.lh + (T.size * T.lh + cap) / 2;
    const xs = [];
    let x = (W - line.w) / 2;
    for (const w of line.words) { xs.push(x); x += w.w + T.sp; }
    // fundo dos trechos destacados (palavras seguidas viram uma caixa só)
    for (let j = 0; j < line.words.length; j++) {
      if (!line.words[j].hl) continue;
      let k = j;
      while (k + 1 < line.words.length && line.words[k + 1].hl) k++;
      const x0 = xs[j] - padX, x1 = xs[k] + line.words[k].w + padX;
      ctx.fillStyle = st.edCor;
      ctx.fillRect(x0, base - cap - padY, x1 - x0, cap + padY * 2);
      j = k;
    }
    line.words.forEach((w, j) => { ctx.fillStyle = w.hl ? onColor(st.edCor) : F_().text; ctx.fillText(w.t, xs[j], base); });
  });
}

/* ---------- Linha fina ---------- */
function layoutFina(maxLines) {
  const text = $('#showFina').checked ? val('#fina') : '';
  if (!text || !maxLines) return { lines: [], h: 0 };
  const size = st.formato === 'quadrado' ? 40 : 44, lh = 1.24;
  ctx.font = FONT.serif(size);
  const lines = clampLines(wrap(ctx, text, M.finaMaxW), maxLines);
  return { lines, size, lh, h: lines.length * size * lh };
}

function drawFina(F, top) {
  if (!F.lines.length) return;
  ctx.font = FONT.serif(F.size);
  ctx.fillStyle = st.finaCor === 'tom' ? mix(st.edCor, F_().toward, F_().tomMix) : F_().fina;
  ctx.textAlign = 'center';
  F.lines.forEach((l, i) => ctx.fillText(l, W / 2, top + i * F.size * F.lh + F.size * 0.95));
  ctx.textAlign = 'left';
}

/* ---------- Pílula do autor / chamada ---------- */
function layoutBadge() {
  if (st.badge === 'autor' && val('#autor')) {
    const text = val('#autor').toLocaleUpperCase('pt-BR'), h = 58, ic = 38;
    ctx.font = FONT.sans(30, 600);
    const iw = st.emblema ? ic * st.emblema.width / st.emblema.height : 0;
    const w = (iw ? 16 + iw + 16 : 34) + ctx.measureText(text).width + 34;
    return { h, w, draw(y) {
      const x = (W - w) / 2, fg = onColor(st.edCor);
      ctx.fillStyle = st.edCor;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
      let tx = x + 34;
      if (iw) { ctx.drawImage(tint(st.emblema, fg), x + 16, y + (h - ic) / 2, iw, ic); tx = x + 16 + iw + 16; }
      ctx.font = FONT.sans(30, 600); ctx.fillStyle = fg; ctx.textBaseline = 'middle';
      ctx.fillText(text, tx, y + h / 2 + 1); ctx.textBaseline = 'alphabetic';
    } };
  }
  if (st.badge === 'chamada' && val('#chamada')) {
    const text = val('#chamada').toLocaleUpperCase('pt-BR'), h = 64;
    ctx.font = FONT.titulo(40);
    const w = Math.min(ctx.measureText(text).width + 44, W - 2 * M.margin);
    return { h, w, draw(y) {
      const x = (W - w) / 2;
      ctx.fillStyle = st.chCor;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
      ctx.font = FONT.titulo(40); ctx.fillStyle = onColor(st.chCor); ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      ctx.fillText(text, W / 2, y + h / 2 + 2, w - 44);
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    } };
  }
  return null;
}

/* ---------- Aba do topo: logo + /editoria ---------- */
function drawTab() {
  const ed = val('#editoria').replace(/^\/+/, ''), label = ed ? `/${ed}` : '';
  const fg = onColor(st.edCor);
  // no SVG, as letras ocupam y 17–113 de 113: alinhamos a base das letras com a base do texto
  const logoW = st.logo ? M.logoH * st.logo.width / st.logo.height : 0;
  ctx.font = FONT.serif(M.tabLabel);
  const lw = label ? ctx.measureText(label).width : 0;
  if (!st.logo) { ctx.font = FONT.titulo(40); }
  const brandW = st.logo ? logoW : ctx.measureText('OPINIÃO SOCIALISTA').width;
  const gap = label ? 8 : 0, tw = brandW + gap + lw + M.tabPadX * 2, tx = (W - tw) / 2;

  ctx.fillStyle = st.edCor;
  ctx.beginPath(); ctx.roundRect(tx, -M.tabRadius, tw, M.tabH + M.tabRadius, M.tabRadius); ctx.fill();

  const lettersH = M.logoH * 96 / 113, baseline = M.tabH / 2 + lettersH / 2;
  let x = tx + M.tabPadX;
  if (st.logo) ctx.drawImage(tint(st.logo, fg), x, baseline - M.logoH, logoW, M.logoH);
  else { ctx.font = FONT.titulo(40); ctx.fillStyle = fg; ctx.fillText('OPINIÃO SOCIALISTA', x, baseline); }
  x += brandW + gap;
  if (label) { ctx.font = FONT.serif(M.tabLabel); ctx.fillStyle = fg; ctx.fillText(label, x, baseline); }
}

/* ---------- Rodapé ---------- */
function footerItems() {
  const items = [];
  if ($('#showSite').checked) items.push(`Leia em: ${st.post ? new URL(st.post.url).host : 'www.opiniaosocialista.com.br'}`);
  if (val('#credito')) items.push(`Foto: ${val('#credito')}`);
  const p = val('#perfil').replace(/^@+/, '');
  if (p) items.push(`@${p}`);
  return items;
}

function drawFooter(items, h) {
  if (!items.length) return;
  const avail = W - 2 * M.margin, minGap = 40;
  // encolhe a fonte até tudo caber numa linha, com folga entre os itens
  const total = () => ws.reduce((a, b) => a + b, 0) + minGap * (items.length - 1);
  let size = M.footerSize + 1, ws;
  do { size--; ctx.font = FONT.sans(size); ws = items.map(t => ctx.measureText(t).width); }
  while (size > 20 && total() > avail);
  // ainda não coube: corta o item mais longo (em geral o crédito) com reticências
  while (total() > avail) {
    const i = ws.indexOf(Math.max(...ws));
    items[i] = items[i].replace(/\s*\S*…?$/, '') + '…';
    ws[i] = ctx.measureText(items[i]).width;
    if (items[i].length < 4) break;
  }
  ctx.fillStyle = F_().foot;
  const y = h - M.footerBottom, xs = [];
  if (items.length === 1) xs.push((W - ws[0]) / 2);
  else {
    xs[0] = M.margin;
    xs[items.length - 1] = W - M.margin - ws[items.length - 1];
    if (items.length === 3) {
      // item do meio no centro da peça; se não couber, no centro do espaço livre
      const start = M.margin + ws[0] + minGap, end = xs[2] - minGap, c = (W - ws[1]) / 2;
      xs[1] = c >= start && c + ws[1] <= end ? c : (start + end - ws[1]) / 2;
    }
  }
  items.forEach((t, i) => ctx.fillText(t, xs[i], y));
}

/* ---------- Composição ---------- */
function render() {
  const h = cv.height;
  ctx.clearRect(0, 0, W, h);

  // 1. fundo sólido + foto na largura da peça (zoom 100% = largura), presa no topo
  const fd = F_();
  ctx.fillStyle = fd.bg; ctx.fillRect(0, 0, W, h);
  let photoBottom = h;
  if (st.img) photoBottom = drawPhoto(h);
  else {
    ctx.fillStyle = st.fundo === 'preto' ? '#6b6b6b' : '#9a9a9a'; ctx.font = FONT.sans(34); ctx.textAlign = 'center';
    ctx.fillText(st.post ? 'Sem foto: envie uma nos ajustes' : 'Escolha uma matéria', W / 2, h * 0.32);
    ctx.textAlign = 'left';
  }

  // 2. textos, de baixo para cima
  const foot = footerItems();
  const bottom = foot.length ? h - M.footerBottom - M.footerSize - 70 : h - 72;
  const minTop = h * (st.formato === 'quadrado' ? 0.36 : 0.42);
  const badge = layoutBadge(), badgeH = badge ? badge.h + M.badgeGap : 0;
  const words = parseTitle(val('#titulo'));

  // se o título não couber, a linha fina perde linhas
  let F, T = null;
  for (let n = 3; n >= 0; n--) {
    F = layoutFina(n);
    const avail = bottom - (F.h ? F.h + M.finaGap : 0) - badgeH - minTop;
    T = words.length ? fitTitle(words, avail) : { lines: [], h: 0, size: 0 };
    if (T) break;
  }
  if (!T) T = layoutTitle(words, M.titleMin);

  const top = bottom - (F.h ? F.h + M.finaGap : 0) - T.h - badgeH;
  hint(T);

  // 3. degradê na cor do fundo: funde a base da foto e garante leitura do texto
  if (st.img) {
    if (photoBottom < h) fade(photoBottom - Math.min(320, photoBottom * 0.45), photoBottom, 1);
    const s = num('#shade') / 100, g0 = top - 460;
    fade(g0, Math.min(h, top + 160), s, true);
  }

  // 4. elementos
  drawTab();
  let y = top;
  if (badge) { badge.draw(y); y += badgeH; }
  if (T.lines.length) { drawTitle(T, y); y += T.h; }
  if (F.h) drawFina(F, y + M.finaGap);
  drawFooter(foot, h);
}

/** Foto com largura = peça × zoom. Presa no topo; a posição vertical só age se ela passar da altura. */
function drawPhoto(h) {
  const img = st.img, zoom = num('#zoom') / 100;
  const dw = W * zoom, dh = img.height * dw / img.width;
  const dx = (W - dw) * num('#px') / 100;
  const dy = dh > h ? (h - dh) * num('#py') / 100 : 0;
  ctx.drawImage(img, dx, dy, dw, dh);
  return Math.min(h, dy + dh);
}

/** Degradê vertical do transparente até a cor do fundo; abaixo de y1 o fundo fica sólido. */
function fade(y0, y1, strength, soft = false) {
  const bg = F_().bg, g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, rgba(bg, 0));
  if (soft) g.addColorStop(0.55, rgba(bg, 0.72 * strength));
  g.addColorStop(1, rgba(bg, (soft ? 0.96 : 1) * strength));
  ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0);
  ctx.fillStyle = rgba(bg, (soft ? 0.96 : 1) * strength); ctx.fillRect(0, y1, W, cv.height - y1);
}

function hint(T) {
  const auto = $('#tAuto').checked;
  if (auto && T.size) $('#tSize').value = T.size;
  $('#tHint').textContent = !T.size ? '' : auto ? `Automático: ${T.size} px` : (T.size < num('#tSize') ? `Reduzido para ${T.size} px para caber` : '');
}

let raf = 0;
function draw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); }

/* ==========================================================================
   Link, download e início
   ========================================================================== */
function utm(campaign) {
  return buildUtm(st.post.url, { source: val('#src'), medium: val('#med'), campaign, content: val('#cont') });
}
function link() { $('#out').textContent = st.post ? utm(val('#camp')) : 'Escolha uma matéria'; }

const dlg = linkDialog({
  dialog: $('#dlg'), form: $('#fCopy'), input: $('#handle'), output: $('#dlgOut'),
  copyBtn: $('#dlgCopy'), cancelBtn: $('#dlgCancel'),
  getLink: handle => { $('#camp').value = handle; savePrefs(); link(); return utm(handle); },
});
['#copy', '#copy2'].forEach(s => $(s).addEventListener('click', () => { if (st.post) dlg.open(); }));

$('#dl').addEventListener('click', async () => {
  const b = $('#dl');
  try { await downloadPNG(cv, `banner-${safeFilename(st.post?.slug || 'opiniao')}-${st.formato}.png`); }
  catch (e) {
    console.error(e);
    b.textContent = 'Não consegui gerar o PNG';
    setTimeout(() => { b.textContent = 'Baixar PNG'; }, 2500);
  }
});

resize();
syncBadge();
draw();
loadFonts([FONT.titulo(80), FONT.serif(44), FONT.sans(27), FONT.sans(30, 600)]).then(draw);
Promise.allSettled([loadSvg(LOGO_URL, 300), loadSvg(EMBLEMA_URL, 300)]).then(([l, e]) => {
  st.logo = l.value || null;
  st.emblema = e.value || null;
  draw();
});
createPostBrowser({ list: $('#list'), search: $('#q'), tag: $('#tag'), more: $('#more'), onSelect: choose });
