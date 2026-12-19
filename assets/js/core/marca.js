/* Marca: logos, paleta e editorias. Valores documentados em docs/marca.md. */

import { loadImg } from './ghost.js';

export const LOGO_URL = new URL('../../marca/os_logo.svg', import.meta.url).href;
export const EMBLEMA_URL = new URL('../../marca/os_emblema.svg', import.meta.url).href;

/* Cores de editoria (amostradas dos banners publicados) */
export const COR = {
  vermelho: '#b62d25',
  roxo:     '#524386',
  verde:    '#2a5e47',
  vinho:    '#7a0e13',
  azul:     '#1f4e79',
  preto:    '#111111',
  grafite:  '#2b2b2b',
  amarelo:  '#ffc72c',
  branco:   '#ffffff',
};

/** Amostras oferecidas nos seletores de cor: [hex, nome]. */
export const PALETA = [
  [COR.vermelho, 'Vermelho'],
  [COR.roxo, 'Roxo (mulheres)'],
  [COR.verde, 'Verde (Palestina)'],
  [COR.vinho, 'Vinho'],
  [COR.azul, 'Azul'],
  [COR.grafite, 'Grafite'],
  [COR.preto, 'Preto'],
  [COR.amarelo, 'Amarelo'],
  [COR.branco, 'Branco'],
];

/* Editorias conhecidas: nome exibido na aba + cor. Tag do Ghost → editoria. */
export const EDITORIAS = [
  { nome: 'brasil',        cor: COR.vermelho, tags: ['nacional', 'brasil'] },
  { nome: 'mulheres',      cor: COR.roxo,     tags: ['secretaria-nacional-de-mulheres', 'mulheres'] },
  { nome: 'palestina',     cor: COR.verde,    tags: ['palestina'] },
  { nome: 'internacional', cor: COR.vermelho, tags: ['internacional'] },
  { nome: 'solidariedade', cor: COR.vermelho, tags: ['solidariedade'] },
  { nome: 'trabalhadores', cor: COR.vermelho, tags: ['classe-trabalhadora'] },
  { nome: 'cultura',       cor: COR.vermelho, tags: ['cultura'] },
];

/** Editoria a partir de uma tag do Ghost; sem correspondência, usa o nome da tag. */
export function editoriaFromTag(tag) {
  if (!tag) return { nome: '', cor: COR.vermelho };
  const e = EDITORIAS.find(x => x.tags.includes(tag.slug));
  return e ? { nome: e.nome, cor: e.cor } : { nome: tag.name.toLowerCase(), cor: COR.vermelho };
}

/** Editoria conhecida pelo nome digitado (para trocar a cor junto). */
export const editoriaByName = nome => EDITORIAS.find(e => e.nome === nome.trim().toLowerCase()) || null;

/* ---------- SVG → imagem ---------- */

/** Carrega um SVG como <img> rasterizável em alta resolução. */
export async function loadSvg(url, height = 600) {
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) throw new Error(r.status);
  const doc = new DOMParser().parseFromString(await r.text(), 'image/svg+xml');
  const svg = doc.documentElement;
  if (svg.nodeName.toLowerCase() !== 'svg') throw new Error('não é SVG');
  const vb = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
  if (vb.length === 4 && vb[3] > 0) {
    svg.setAttribute('height', height);
    svg.setAttribute('width', Math.round(height * vb[2] / vb[3]));
  }
  const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
  const img = await loadImg(URL.createObjectURL(blob));
  if (!img.width || !img.height) throw new Error('sem tamanho');
  return img;
}

/** Versão da imagem pintada inteira de uma cor (com cache). */
const tintCache = new WeakMap();
export function tint(img, color) {
  let byColor = tintCache.get(img);
  if (!byColor) tintCache.set(img, byColor = {});
  if (byColor[color]) return byColor[color];
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
  return byColor[color] = c;
}
