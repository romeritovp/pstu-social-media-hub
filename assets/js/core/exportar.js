/* Saída: baixar PNG, copiar texto. */

/** Baixa o canvas como PNG. Falha se alguma imagem não passou pelo proxy (canvas "tainted"). */
export function downloadPNG(canvas, filename) {
  return new Promise((ok, bad) => {
    try {
      canvas.toBlob(blob => {
        if (!blob) return bad(new Error('não consegui gerar o PNG'));
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        ok();
      }, 'image/png');
    } catch (e) { bad(e); }
  });
}

/** Copia texto. Sem permissão de área de transferência, seleciona o nó de recurso para Ctrl+C. */
export async function copyText(text, fallbackNode) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    if (fallbackNode) getSelection().selectAllChildren(fallbackNode);
    return false;
  }
}

export function safeFilename(s) {
  return (s || 'peca').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
}

/** Baixa um texto ou Blob como arquivo (ex.: SVG). */
export function downloadBlob(data, filename, type = 'application/octet-stream') {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
