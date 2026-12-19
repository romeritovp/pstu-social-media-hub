/* Painel "Matérias": busca, filtro por tag, paginação e escolha.
   Uso: createPostBrowser({ list, search, tag, more, onSelect }) */

import { el, debounce } from './dom.js';
import { fetchPosts, viaProxy, ghostSize, fmtDate, mainTag } from './ghost.js';

export function createPostBrowser({ list, search, tag, more, onSelect, autoSelectFirst = true }) {
  const st = { page: 1, pages: 1, loading: false, selected: null };

  function card(post) {
    const img = post.feature_image
      ? el('img', { className: 'post-card__img', src: viaProxy(ghostSize(post.feature_image, 300)), alt: '', loading: 'lazy' })
      : el('div', { className: 'post-card__img' });
    const meta = `${fmtDate(post.published_at)} · ${mainTag(post)?.name || 'sem tag'}`;
    const b = el('button', { type: 'button', className: 'post-card' },
      img,
      el('div', { className: 'post-card__body' },
        el('span', { className: 'post-card__title', textContent: post.title }),
        el('span', { className: 'post-card__meta', textContent: meta })));
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => select(post, b));
    return b;
  }

  function select(post, btn) {
    list.querySelectorAll('.post-card').forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
    st.selected = post;
    onSelect(post);
  }

  async function load(reset) {
    if (st.loading) return;
    st.loading = true;
    if (reset) { st.page = 1; list.textContent = ''; }
    const msg = el('div', { className: 'notice', textContent: 'Carregando…' });
    list.append(msg);
    try {
      const { posts, pages } = await fetchPosts({ page: st.page, q: search.value.trim(), tag: tag.value.trim() });
      msg.remove();
      st.pages = pages;
      if (!posts.length && reset) list.append(el('div', { className: 'notice', textContent: 'Nenhuma matéria encontrada.' }));
      const cards = posts.map(card);
      list.append(...cards);
      more.hidden = st.page >= st.pages;
      if (reset && autoSelectFirst && cards[0] && !st.selected) select(posts[0], cards[0]);
    } catch (e) {
      msg.className = 'notice notice--error';
      msg.textContent = `Não consegui carregar as matérias (${e.message}). Confira se o proxy.php está no servidor e o config.php tem a chave.`;
    }
    st.loading = false;
  }

  const reload = debounce(() => load(true), 450);
  search.addEventListener('input', reload);
  tag.addEventListener('input', reload);
  more.addEventListener('click', () => { st.page++; load(false); });

  load(true);
  return { reload: () => load(true), get selected() { return st.selected; } };
}

/* ---------- Resumo da matéria escolhida e "colar link" ---------- */

export const SITE = 'opiniaosocialista.com.br';

/** O link é do site do Opinião? */
export const isSiteUrl = url => { try { return new URL(url).hostname.endsWith(SITE); } catch { return false; } };

/** Mostra a matéria escolhida num .post-summary (ou o estado vazio). */
export function renderPostSummary(box, post, emptyText = 'Escolha uma matéria na lista.') {
  box.textContent = '';
  if (!post) {
    box.className = 'post-summary post-summary--empty';
    box.textContent = emptyText;
    return;
  }
  box.className = 'post-summary';
  const img = post.feature_image
    ? el('img', { className: 'post-summary__img', src: viaProxy(ghostSize(post.feature_image, 300)), alt: '' })
    : el('div', { className: 'post-summary__img' });
  const u = new URL(post.url);
  const meta = post.published_at ? fmtDate(post.published_at) : u.host + u.pathname;
  box.append(img, el('div', {},
    el('div', { className: 'post-summary__title', textContent: post.title || 'Link colado' }),
    el('div', { className: 'post-summary__meta', textContent: meta })));
}

/** Aceita "pstu.org.br/x" sem o https://. Devolve URL ou null. */
export function parseUrl(v) {
  v = v.trim();
  if (!v) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(v) && /^[^\s/]+\.[^\s]+/.test(v)) v = `https://${v}`;
  try {
    const u = new URL(v);
    return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u : null;
  } catch { return null; }
}

/**
 * Campo de colar link. Link válido vira uma matéria mínima { url, slug, title: '' } e desmarca a lista.
 * external: 'warn' (avisa que o link não é do site) ou 'ok' (qualquer link é esperado).
 */
export function bindUrlPaste({ input, hint, list, onPost, external = 'warn' }) {
  input.addEventListener('input', debounce(() => {
    const v = input.value.trim();
    hint.textContent = '';
    if (!v) return;
    const u = parseUrl(v);
    if (!u) { hint.textContent = 'Isso não parece um link. Copie o endereço completo.'; return; }
    if (external === 'warn' && !u.hostname.endsWith(SITE)) hint.textContent = `Atenção: este link não é do ${SITE}. O rastreamento só aparece no GA4 do site.`;
    list.querySelectorAll('.post-card').forEach(b => b.setAttribute('aria-pressed', 'false'));
    const slug = u.pathname.split('/').filter(Boolean).pop() || '';
    onPost({ url: u.href, slug, title: '' });
  }, 300));
}
