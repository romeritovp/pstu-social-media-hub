/* Links com UTM. Convenção em docs/utm.md. */

export const slugify = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9._]+/g, '-').replace(/^[-.]+|[-.]+$/g, '');

/** @ do Instagram: minúsculas, a-z 0-9 . _ , até 30 caracteres. */
export const cleanHandle = v => (v || '').toLowerCase().replace(/^@+/, '').replace(/[^a-z0-9._]/g, '').slice(0, 30);

/** Monta o link: valores vazios não entram. */
export function buildUtm(url, { source, medium, campaign, content } = {}) {
  const u = new URL(url);
  // tira UTMs que já vieram no link colado, para não misturar origens
  for (const k of [...u.searchParams.keys()]) if (k.startsWith('utm_')) u.searchParams.delete(k);
  const p = { utm_source: source, utm_medium: medium, utm_campaign: campaign, utm_content: content };
  for (const [k, v] of Object.entries(p)) { const c = slugify(v); if (c) u.searchParams.set(k, c); }
  return u.toString();
}
