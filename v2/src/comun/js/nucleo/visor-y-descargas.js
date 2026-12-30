/* Capacidades del visor (descargas y Claude) */
let DL = null, SAMPLE = null;
if (window.claude && typeof window.claude.use === 'function') {
  window.claude.use('downloads').then(d => { DL = d; }).catch(() => {});
  window.claude.use('sample').then(s => { SAMPLE = s; if (s) { $('#runAi').hidden = false; $('#aiText').hidden = false; $('#aiHint').textContent = 'El análisis rápido busca en los documentos las expresiones asociadas a cada variable. «Analizar con Claude» lee los documentos completos, aplica los criterios del Vademécum y localiza cifras útiles; envía su texto a Claude.'; renderSummary(); } }).catch(() => {});
}
async function saveFile(filename, blob, el) {
  if (DL) {
    try { await DL.save({filename, data: blob}); status(el, 'Archivo «' + filename + '» descargado.', 'ok'); }
    catch (e) {
      if (e && e.code === 'declined') status(el, 'Descarga cancelada.', 'warn');
      else if (e && e.code === 'rate_limited') status(el, 'Hay otra descarga pendiente de confirmar. Inténtalo en unos segundos.', 'warn');
      else status(el, 'No se pudo descargar el archivo en esta vista (' + (e && e.code || 'error') + ').', 'err');
    }
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  status(el, 'Descarga iniciada: «' + filename + '». Si no aparece, revisa la carpeta de descargas o los permisos del navegador.', 'ok');
}

