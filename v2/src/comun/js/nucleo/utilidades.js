/* ================= Utilidades ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const nf2 = new Intl.NumberFormat('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const nf0 = new Intl.NumberFormat('es-ES', {maximumFractionDigits: 0});
const nfq = new Intl.NumberFormat('es-ES', {maximumFractionDigits: 2});
const eur = v => nf0.format(Math.round(v)) + ' €';
const eurU = v => (v >= 100 ? nfq.format(v) : nf2.format(v)) + ' €';
const pct = v => nfq.format(v * 100) + ' %';
const compactEur = v => {
  const a = Math.abs(v);
  if (a >= 1e9) return nfq.format(v / 1e9) + ' mil M€';
  if (a >= 1e6) return nfq.format(Math.round(v / 1e4) / 100) + ' M€';
  if (a >= 1e3) return nfq.format(Math.round(v / 10) / 100) + ' mil €';
  return eur(v);
};
const uid = () => Math.random().toString(36).slice(2, 9);
const byCode = Object.fromEntries(VAD.map(v => [v.c, v]));
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const store = {
  get(k, d) { try { const v = localStorage.getItem('{{prefijo_almacen}}.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('{{prefijo_almacen}}.' + k, JSON.stringify(v)); return true; } catch { return false; } }
};
const status = (el, msg, kind = '') => { el.className = 'status' + (kind ? ' ' + kind : ''); el.textContent = msg; };

