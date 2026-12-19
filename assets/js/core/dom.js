/* Atalhos de DOM e armazenamento local. */

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Cria um elemento: el('span', { className: 'x', textContent: 'oi' }, filho1, filho2) */
export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/** localStorage que nunca quebra (modo privado, cota cheia, bloqueio). */
export const store = {
  get(k, fallback = null) {
    try { const v = localStorage.getItem(k); return v === null ? fallback : v; } catch { return fallback; }
  },
  set(k, v) {
    try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* ignora */ }
  },
  getJSON(k, fallback = null) {
    try { return JSON.parse(this.get(k)) ?? fallback; } catch { return fallback; }
  },
  setJSON(k, v) { this.set(k, JSON.stringify(v)); },
};

export function debounce(fn, ms = 300) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}
