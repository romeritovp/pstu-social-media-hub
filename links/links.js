/* Links rastreáveis: link de matéria com UTM, em 4 passos.
   1. matéria (lista ou link colado) → 2. canal → 3. quem compartilha → 4. link pronto */

import { $, el, store } from '../assets/js/core/dom.js';
import { createPostBrowser, renderPostSummary, bindUrlPaste } from '../assets/js/core/seletor.js';
import { buildUtm, slugify } from '../assets/js/core/utm.js';
import { copyText } from '../assets/js/core/exportar.js';
import { CANAIS, canalById, mensagem, shareUrl, SHARE_LABEL, QUEM_KEY } from '../assets/js/core/canais.js';
import { icon } from '../assets/js/core/icones.js';

const st = {
  post: null,                                        // { url, title, custom_excerpt, feature_image, published_at }
  canal: canalById(store.get('links_canal')) || null,
  msgAuto: '',                                       // última mensagem gerada (para saber se a pessoa editou)
  lastLink: '',
};

/* ---------- 1. Matéria ---------- */
function choose(post) {
  st.post = post;
  $('#url').value = '';
  $('#urlHint').textContent = '';
  renderPostSummary($('#summary'), post);
  update();
}

bindUrlPaste({
  input: $('#url'), hint: $('#urlHint'), list: $('#list'),
  onPost: post => { st.post = post; renderPostSummary($('#summary'), post); update(); },
});

/* ---------- 2. Canal ---------- */
function renderCanais() {
  const box = $('#canais');
  const grupos = [...new Set(CANAIS.map(c => c.grupo))];
  for (const g of grupos) {
    const opts = el('div', { className: 'choice-group__options' });
    for (const c of CANAIS.filter(x => x.grupo === g)) {
      const b = el('button', { type: 'button', className: 'choice' });
      const ic = icon(c.source, 'choice__icon');
      if (ic) b.append(ic);
      b.append(c.nome);
      b.dataset.id = c.id;
      b.setAttribute('aria-label', `${g}: ${c.nome}`);
      b.addEventListener('click', () => { st.canal = c; store.set('links_canal', c.id); syncCanais(); update(); });
      opts.append(b);
    }
    box.append(el('div', { className: 'choice-group' }, el('span', { className: 'choice-group__label', textContent: g }), opts));
  }
  syncCanais();
}
function syncCanais() {
  document.querySelectorAll('#canais .choice').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === st.canal?.id)));
}

/* ---------- 3. Quem compartilha ---------- */
const quem = () => slugify($('#quem').value.replace(/^@+/, ''));
$('#quem').value = store.get(QUEM_KEY, store.get('links_quem', ''));
$('#quem').addEventListener('input', () => { store.set(QUEM_KEY, $('#quem').value.trim() || null); update(); });

/* ---------- 4. Resultado ---------- */
function update() {
  const p = st.post, c = st.canal, out = $('#out');
  const ready = !!(p && c);
  $('#copy').disabled = !ready;
  $('#quemHint').textContent = $('#quem').value.trim() && !quem()
    ? 'Use letras, números, ponto ou traço.'
    : 'Fica guardado neste navegador. Serve para saber quais perfis e núcleos trazem mais leitores.';

  if (!ready) {
    out.textContent = !p ? 'Escolha a matéria e onde vai compartilhar.' : 'Agora escolha onde vai compartilhar.';
    $('#share').hidden = $('#native').hidden = $('#msgField').hidden = true;
    $('#dica').textContent = '';
    return;
  }

  const link = buildUtm(p.url, { source: c.source, medium: c.medium, campaign: quem() });
  out.textContent = link;
  $('#dica').textContent = c.dica + (quem() ? '' : ' Sem o passo 3 o link funciona, mas não dá para saber quem compartilhou.');

  // mensagem pronta: regenera se a pessoa não editou; se editou, só troca o link
  const field = $('#msgField'), ta = $('#msg');
  field.hidden = !c.msg;
  if (c.msg) {
    const auto = mensagem(c, { title: p.title, excerpt: p.custom_excerpt, link });
    if (!ta.value || ta.value === st.msgAuto) ta.value = auto;
    else if (st.lastLink) ta.value = ta.value.split(st.lastLink).join(link);
    st.msgAuto = auto;
    fitTextarea(ta);
  }
  st.lastLink = link;

  const share = shareUrl(c, { title: p.title, link, text: c.msg ? ta.value : '' });
  const a = $('#share');
  a.hidden = !share;
  if (share) { a.href = share; a.textContent = SHARE_LABEL[c.share]; }

  $('#native').hidden = !navigator.share || !!share;
}

/** Altura da caixa acompanha o texto (sem barra de rolagem). */
function fitTextarea(ta) {
  ta.style.height = 'auto';
  ta.style.height = `${ta.scrollHeight + 2}px`;
}

// o link do botão "Abrir no WhatsApp" acompanha a mensagem editada
$('#msg').addEventListener('input', () => {
  fitTextarea($('#msg'));
  const c = st.canal;
  if (c?.share && st.post) $('#share').href = shareUrl(c, { title: st.post.title, link: st.lastLink, text: $('#msg').value });
});

async function copyWithFeedback(btn, text, node) {
  const label = btn.textContent;
  const ok = await copyText(text, node);
  if (!ok && node instanceof HTMLTextAreaElement) node.select();
  btn.textContent = ok ? 'Copiado!' : 'Selecionado: copie com Ctrl+C';
  setTimeout(() => { btn.textContent = label; }, 1800);
}
$('#copy').addEventListener('click', () => copyWithFeedback($('#copy'), st.lastLink, $('#out')));
$('#copyMsg').addEventListener('click', () => copyWithFeedback($('#copyMsg'), $('#msg').value, $('#msg')));
$('#native').addEventListener('click', () => {
  navigator.share({ title: st.post?.title || undefined, url: st.lastLink }).catch(() => {});
});

/* ---------- Início ---------- */
renderCanais();
update();
createPostBrowser({ list: $('#list'), search: $('#q'), tag: $('#tag'), more: $('#more'), onSelect: choose });
