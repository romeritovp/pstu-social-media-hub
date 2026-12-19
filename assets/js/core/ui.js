/* Controles de interface reutilizáveis entre ferramentas. */

import { el } from './dom.js';
import { cleanHandle } from './utm.js';
import { copyText } from './exportar.js';

/**
 * Amostras de cor dentro de um .swatches.
 * options: [[hex, nome], …]; withOriginal: mostra "Original"; onChange(valor).
 * Devolve { set(valor) } para atualizar a seleção de fora.
 */
export function swatches(box, { options, value, withOriginal = false, onChange }) {
  let current = value;
  function render() {
    box.textContent = '';
    if (withOriginal) {
      const o = el('button', { type: 'button', className: 'swatch swatch--label', textContent: 'Original' });
      o.setAttribute('aria-pressed', String(current === 'orig'));
      o.addEventListener('click', () => pick('orig'));
      box.append(o);
    }
    for (const [hex, nome] of options) {
      const b = el('button', { type: 'button', className: 'swatch', title: nome });
      b.style.setProperty('--swatch-color', hex);
      b.setAttribute('aria-label', nome);
      b.setAttribute('aria-pressed', String(hex === current));
      b.addEventListener('click', () => pick(hex));
      box.append(b);
    }
    const custom = el('input', { type: 'color', className: 'swatch swatch--custom', title: 'Outra cor',
      value: /^#[0-9a-f]{6}$/i.test(current) ? current : '#ffffff' });
    custom.setAttribute('aria-label', 'Escolher outra cor');
    custom.addEventListener('input', () => { current = custom.value; onChange(current); });
    custom.addEventListener('change', () => pick(custom.value));
    box.append(custom);
  }
  function pick(v) { current = v; render(); onChange(v); }
  render();
  return { set(v) { current = v; render(); }, get value() { return current; } };
}

/**
 * Controle segmentado: botões com data-value dentro de um .segmented.
 * Devolve { set(valor), value }.
 */
export function segmented(box, { value, onChange }) {
  let current = value;
  const buttons = [...box.querySelectorAll('button[data-value]')];
  const sync = () => buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.value === current)));
  buttons.forEach(b => b.addEventListener('click', () => { current = b.dataset.value; sync(); onChange(current); }));
  sync();
  return { set(v) { current = v; sync(); }, get value() { return current; } };
}

/**
 * Diálogo "Em qual perfil isso será compartilhado?".
 * getLink(handle) devolve o link final; o @ vai para utm_campaign.
 */
export function linkDialog({ dialog, form, input, output, copyBtn, cancelBtn, getLink }) {
  function refresh() {
    const h = input.value;
    output.textContent = h ? getLink(h) : 'Digite o perfil para gerar o link.';
    copyBtn.disabled = !h;
  }
  input.addEventListener('input', () => {
    const c = cleanHandle(input.value);
    if (c !== input.value) input.value = c;
    refresh();
  });
  cancelBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!input.value) return;
    const ok = await copyText(getLink(input.value), output);
    copyBtn.textContent = ok ? 'Copiado!' : 'Selecionado: copie com Ctrl+C';
    if (ok) setTimeout(() => dialog.close(), 900);
  });
  return {
    open() {
      input.value = '';
      copyBtn.textContent = 'Copiar link';
      refresh();
      dialog.showModal();
      input.focus();
    },
  };
}
