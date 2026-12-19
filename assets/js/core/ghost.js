/* Acesso às matérias do Ghost, sempre via proxy PHP (guarda a chave e contorna CORS). */

// Caminho do proxy resolvido a partir deste arquivo: funciona em qualquer pasta de ferramenta.
export const API = new URL('../../../proxy.php', import.meta.url).href;

/** Lista matérias. Devolve { posts, pages }. */
export async function fetchPosts({ page = 1, q = '', tag = '' } = {}) {
  const p = new URLSearchParams({ action: 'posts', page, q, tag });
  const r = await fetch(`${API}?${p}`);
  let j;
  try { j = await r.json(); } catch { throw new Error(`resposta inválida (${r.status})`); }
  if (!r.ok) throw new Error(j.error || r.status);
  return { posts: j.posts || [], pages: j.meta?.pagination?.pages || 1 };
}

/** URL da imagem passando pelo proxy (necessário para exportar o canvas). */
export const viaProxy = url => `${API}?action=img&url=${encodeURIComponent(url)}`;

/** Pede ao Ghost uma versão redimensionada da imagem (só imagens hospedadas no Ghost). */
export function ghostSize(url, w) {
  if (!url) return url;
  return url.includes('/content/images/') && !url.includes('/size/')
    ? url.replace('/content/images/', `/content/images/size/w${w}/`)
    : url;
}

export function loadImg(src) {
  return new Promise((ok, bad) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = bad;
    i.src = src;
  });
}

/** Carrega a foto de destaque em boa resolução, com recuo para o original. */
export async function loadFeatureImage(post, width = 2000) {
  if (!post?.feature_image) return null;
  try { return await loadImg(viaProxy(ghostSize(post.feature_image, width))); }
  catch {
    try { return await loadImg(viaProxy(post.feature_image)); } catch { return null; }
  }
}

export const fmtDate = s => new Date(s).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

/* ---------- Metadados da matéria ---------- */

// Tags técnicas do site que não são editoria
const TECH_TAG = /^(hash-|capa$|manchete|video-home$|destaque)/;

/** Primeira tag "de verdade" da matéria. */
export function mainTag(post) {
  return (post?.tags || []).find(t => !TECH_TAG.test(t.slug) && t.visibility !== 'internal') || null;
}

/** Nome do autor sem o local ("Soraya Misleh, de São Paulo" → "Soraya Misleh"). */
export function authorName(post) {
  const n = post?.authors?.[0]?.name || '';
  return n.split(/,\s+de\s+/i)[0].trim();
}

/** Texto puro de um campo que pode vir com HTML (ex.: legenda da foto). */
export function plainText(html) {
  if (!html) return '';
  return new DOMParser().parseFromString(html, 'text/html').body.textContent.trim();
}
