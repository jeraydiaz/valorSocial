const MX = [['irpf', 'IRPF retenido al personal e ingresado en Hacienda'], ['sst', 'Seguridad Social a cargo del trabajador'], ['iva', 'IVA neto ingresado (repercutido menos soportado)']];
const numIn = v => v != null ? nfq.format(v) : '';
/* Número con signo: admite paréntesis contables y guion delante */
function sNum(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  const s = String(v ?? '').trim(); if (!s) return null;
  const neg = /^\(.*\)$/.test(s) || /^[-–−]/.test(s);
  const n = toNum(s.replace(/[()\-–−]/g, ''));
  return n == null ? null : neg ? -n : n;
}
