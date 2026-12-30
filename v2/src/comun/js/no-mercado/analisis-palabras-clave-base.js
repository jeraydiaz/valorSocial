/* ---- Motor de palabras clave ---- */
const splitS = t => String(t).split(/(?<=[.!?;])\s+/).map(s => s.trim()).filter(s => s.length > 3);
const COMP = VAD.map(v => ({v, kws: v.kw.map(k => { const strong = k[0] === '!'; const t = k.replace('!', ''); return {t, w: strong ? 2 : 1, re: new RegExp('(^|[^a-z0-9])' + escRe(t))}; })}));
const COMPR = RESTO.map(r => ({r, kws: r.kw.map(t => new RegExp('(^|[^a-z0-9])' + escRe(t)))}));
const clip = (s, n = 280) => s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
