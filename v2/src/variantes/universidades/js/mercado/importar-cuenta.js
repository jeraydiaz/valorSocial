/* Importar la cuenta. Cada línea da una etiqueta y sus importes; las columnas se resuelven con todo el documento:
   se descartan números de casilla (00255) y de nota (17.1, «5, 6 y 7»), un guion cuenta como cero y,
   si hay dos ejercicios, se toma la primera columna (el ejercicio actual). */
const PLTOK = /\(\s?[-–−]?\d[\d.]*(?:,\d+)?\s?\)|[-–−]?\d[\d.]*(?:,\d+)?|(?<![\wÀ-ÿ])[-–—](?![\wÀ-ÿ\d])/g;
const plClean = l => { let s = String(l); for (let k = 0; k < 3; k++) s = s.replace(/^\s*(?:[A-Za-z]\.?\d*\)|\d{1,2}[.)]|[ivx]+\))\s*/i, ''); return s.replace(/[\s:–—-]+$/, '').trim(); };
const plIsDash = t => typeof t === 'string' && /^[-–—]$/.test(t.trim());
const plFormatted = t => typeof t === 'number' || /[(),]|^[-–−—]|\d\.\d{3}|\d{3}/.test(t);
function plPair(line) {
  const s = String(line).replace(/[\t;|]/g, '  ').replace(/\.{3,}/g, '  ');
  const lead = s.match(/^\s*(?:(?:[A-Za-z]\.?\d*\)|\d{1,2}[.)]|[ivx]+\))\s*){0,3}/i)[0].length;
  const all = []; let m; PLTOK.lastIndex = lead;
  while ((m = PLTOK.exec(s))) all.push(m);
  if (!all.length) return null;
  const label = plClean(s.slice(0, all[0].index));
  if (label.replace(/[^A-Za-zÀ-ÿ]/g, '').length < 4) return null;
  let t = all.map(x => x[0].trim()).filter(x => !/^0\d{2,}$/.test(x));
  /* notas delante de un importe con formato: 9 · 17.1 · 5, 6 y 7 */
  let k = 0; while (k < t.length && /^\d{1,2}(\.\d{1,2})?$/.test(t[k])) k++;
  if (k && t.slice(k).some(plFormatted)) t = t.slice(k);
  if (!t.length) return null;
  return [label, t];
}
const plVal = t => typeof t === 'number' ? t : plIsDash(t) ? 0 : sNum(t.replace(/\s/g, ''));
/* Cuenta del resultado económico patrimonial (contabilidad pública de las universidades) */
const PLCREP = /economico.?patrimonial|ahorro (o|\/) ?desahorro|gestion ordinaria|transferencias y subvenciones (recibidas|concedidas)/;
const plHasNum = l => { const p = plPair(l); return !!p && p[1].some(plFormatted); };
/* Une a su partida la continuación de una etiqueta partida en dos líneas («Transferencias y subvenciones 1.481 / concedidas») */
function plJoin(lines) {
  const L = lines.filter(l => String(l).trim()); if (!PLCREP.test(norm(L.join(' ')).replace(/\s+/g, ' '))) return lines;
  const out = [];
  L.forEach(l => {
    const i = out.length - 1, prev = out[i];
    if (prev != null && /^\s*[a-zà-ÿ]/.test(l) && !/^\s*[a-z]\.?\d*\)/.test(l) && !/\d/.test(l) && plHasNum(prev)) { const m = prev.match(/^(.*?[A-Za-zÀ-ÿ)(](?=[\s(–-]*\d))(.*)$/); if (m) { out[i] = m[1] + ' ' + l.trim() + '  ' + m[2]; return; } }
    if (prev != null && /^\s*DESAHORRO/.test(l) && plHasNum(prev)) { const m = prev.match(/^(.*?ahorro o)(.*)$/i); if (m) { out[i] = m[1] + ' ' + l.trim() + '  ' + m[2]; return; } }
    out.push(l);
  });
  return out;
}
function plAssign(pairs) {
  pairs = pairs.filter(p => p && p[1] && p[1].length);
  const crep = pairs.some(p => PLCREP.test(norm(p[0]).replace(/\s+/g, ' ')));
  const cnt = {}; pairs.forEach(p => { const n = Math.min(p[1].length, 4); cnt[n] = (cnt[n] || 0) + 1; });
  const ncols = +Object.entries(cnt).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] || 1;
  const got = {}, x = {}; let resRank = 9;
  pairs.forEach(p => {
    let t = p[1]; if (t.length > ncols) t = t.slice(-ncols);
    const raw = plVal(t[0]); if (raw == null) return;
    const l = norm(plClean(p[0])).replace(/\s+/g, ' ').replace(/^[^a-z(]+/, '').replace(/^\(?[ivx]+[.)\-]*\s+(?=resultado)/, ''), v = Math.abs(raw);
    if (crep && /^imputacion de subvenciones/.test(l)) { got.subvCap = (got.subvCap || 0) + v; return; }
    const r = /subv|donac/.test(l) ? -1 : PLRES.findIndex(re => re.test(l));
    if (r >= 0) { if (r < resRank) { resRank = r; got.resultado = raw; } return; }
    if (/^gastos de personal/.test(l)) { if (x.gp == null) x.gp = v; return; }
    if (/^(indemnizaciones|servicios de trabajo de socios)/.test(l)) { x.ind = (x.ind || 0) + v; return; }
    if (/^(otros gastos sociales|retribuciones a largo plazo|retribuciones mediante instrumentos)/.test(l)) { x.ogs = (x.ogs || 0) + v; return; }
    if (/^cargas sociales/.test(l)) { if (x.cs == null) x.cs = v; return; }
    if (/seguridad social a cargo/.test(l)) { if (x.ss == null) x.ss = v; return; }
    if (/antes de impuesto/.test(l)) return;
    for (const k of PLORD) { if (PLBY[k][2].test(l)) { if (!(k in got)) got[k] = v; break; } }
  });
  if (x.cs != null) got.cargas = x.cs; else if (x.ss != null || x.ogs != null) got.cargas = (x.ss || 0) + (x.ogs || 0);
  if (got.sueldos != null && x.ind) got.sueldos += x.ind;
  if (x.gp != null) {
    if (got.sueldos == null && got.cargas == null) { got.sueldos = x.gp; got._gp = true; }
    else if (got.sueldos == null) got.sueldos = Math.max(0, x.gp - got.cargas);
    else if (Math.abs(x.gp - got.sueldos - (got.cargas || 0)) > 1) got._dif = x.gp - got.sueldos - (got.cargas || 0);
  }
  /* En contabilidad pública el total de transferencias recibidas ya incluye las de capital imputadas */
  if (crep && got.transf != null && got.subvCap) got.transf = Math.max(0, Math.round((got.transf - got.subvCap) * 100) / 100);
  got._cols = ncols;
  return got;
}
/* Cuenta a dos bloques, gastos a la izquierda e ingresos a la derecha: se lee primero uno y después el otro */
function plPdfPage(items) {
  const T = items.filter(i => i.str && i.str.trim()), all = plPdfLines(items), n = norm(all.join(' ')).replace(/\s+/g, ' ');
  if (!/resultado.{0,60}economico.{0,3}patrimonial/.test(n)) return all;
  const at = w => T.find(i => norm(i.str).trim() === w), a = at('gastos'), b = at('ingresos');
  if (!a || !b || Math.abs(a.transform[4] - b.transform[4]) < 120) return all;
  const cut = Math.max(a.transform[4], b.transform[4]) - 4;
  return plPdfLines(T.filter(i => i.transform[4] < cut)).concat(plPdfLines(T.filter(i => i.transform[4] >= cut)));
}
/* Líneas de una página PDF reconstruidas por posición: el importe queda junto a su partida aunque el PDF lo guarde aparte */
function plPdfLines(items) {
  const rows = [];
  items.forEach(i => { if (!i.str || !i.str.trim()) return; const x = i.transform[4], y = i.transform[5]; let r = rows.find(r => Math.abs(r.y - y) <= 2.5); if (!r) rows.push(r = {y, it: []}); r.it.push({x, w: i.width || 0, s: i.str}); });
  /* Los trozos de una misma palabra o cifra se unen sin espacio; entre columnas se dejan dos */
  return rows.sort((a, b) => b.y - a.y).map(r => { const it = r.it.sort((a, b) => a.x - b.x); let out = '', prev = null;
    it.forEach(t => { const s = prev ? t.s : t.s.trimStart(); if (prev) { const gap = t.x - (prev.x + prev.w); out += gap < 0.8 && !/\s$/.test(prev.s) && !/^\s/.test(t.s) ? '' : gap < 6 ? ' ' : '  '; } out += s.trim() === '' ? '' : s.trim(); prev = t; });
    return out.replace(/ {3,}/g, '  '); });
}
/* Si el documento trae más estados (balance, memoria, impuesto), se leen solo las páginas tituladas
   «Cuenta de pérdidas y ganancias» o «Cuenta de resultados» que contienen partidas reconocibles */
function plPdfPairs(pages) {
  const head = l => { const n = norm(l).replace(/\s+/g, ' ').trim(); return n.length < 140 && /^([ivx\d]+[.)]*\s+)*(cuentas? (de perdidas y ganancias|de resultados|del? resultado)|resultado economico.?patrimonial)/.test(n) && !/\.$/.test(n); };
  const score = ls => { const g = plAssign(plJoin(ls).map(plPair)); return Object.keys(g).filter(k => k[0] !== '_').length; };
  const pl = pages.filter(ls => ls.some(head)).map(ls => [ls, score(ls)]).filter(x => x[1] >= 1);
  return (pl.some(x => x[1] >= 3) ? pl.map(x => x[0]) : pages).flatMap(plJoin).map(plPair);
}
function plApply(pairs, origen) {
  const st = $('#stM'), got = plAssign(pairs), gp = got._gp, dif = got._dif, cols = got._cols; delete got._gp; delete got._dif; delete got._cols;
  const n = Object.keys(got).length;
  if (!n) { status(st, 'No he reconocido ninguna partida de la cuenta en ' + origen + '. Escribe los importes a mano.', 'err'); return; }
  S.mk.pl = got; save(); renderMk();
  status(st, `Leídas ${n} partidas de ${origen}${cols > 1 ? ' (columna del ejercicio actual)' : ''}. Revisa los importes antes de seguir; las partidas que no aparecen en el documento quedan vacías.` + (gp ? ' Solo aparece el total de gastos de personal: lo he puesto en sueldos y salarios; sepáralo de las cargas sociales.' : '') + (dif ? ` Los gastos de personal de la cuenta no cuadran con sueldos más cargas sociales por ${eur(dif)}: revísalos.` : ''), gp || dif ? 'warn' : 'ok');
}
/* Excel: se localiza la fila de cabecera (años, «Nota») para leer la columna del ejercicio más reciente y no la de notas */
function plXlsxPairs(wb) {
  const sheets = []; wb.eachSheet(ws => sheets.push(ws));
  const txt = ws => { let s = ws.name + ' '; for (let r = 1; r <= Math.min(6, ws.rowCount); r++) ws.getRow(r).eachCell(c => { const v = cellVal(c.value); if (typeof v === 'string') s += v + ' '; }); return norm(s); };
  const pref = sheets.filter(ws => /perdidas y ganancias|cuenta de resultados|resultados|pyg|economico.?patrimonial/.test(txt(ws)));
  const out = [];
  (pref.length ? pref : sheets).forEach(ws => {
    let amt = null, notes = new Set(), year = 0;
    for (let r = 1; r <= Math.min(30, ws.rowCount) && amt == null; r++) {
      const cells = []; ws.getRow(r).eachCell((c, col) => cells.push([col, cellVal(c.value)]));
      const yrs = cells.map(([col, v]) => { const s = String(v ?? '').trim(); const m = s.length <= 30 && s.match(/^(?:ejercicio|año|periodo|saldo|importe)?\s*((?:19|20)\d{2})(?:\s*\(?\w*\)?)?$/i); return m ? [col, +m[1]] : null; }).filter(Boolean);
      if (yrs.length) { yrs.forEach(([col, y]) => { if (y > year) { year = y; amt = col; } }); cells.forEach(([col, v]) => { if (/^notas?$/i.test(String(v ?? '').trim())) notes.add(col); }); }
    }
    ws.eachRow(row => {
      let label = '', lcol = 0; const vals = [];
      row.eachCell((c, col) => { const v = cellVal(c.value);
        if (!label) { if (typeof v === 'string' && v.replace(/[^A-Za-zÀ-ÿ]/g, '').length >= 4) { label = v; lcol = col; } return; }
        if (notes.has(col)) return;
        if (amt != null) { if (col === amt) vals.push(typeof v === 'number' ? v : typeof v === 'string' && /\d|^\s*[-–—]\s*$/.test(v) && !/[A-Za-zÀ-ÿ]{3}/.test(v) ? v : null); return; }
        if (typeof v === 'number' || (typeof v === 'string' && /\d/.test(v) && !/[A-Za-zÀ-ÿ]{3}/.test(v))) vals.push(v); });
      if (!label) return;
      let t = vals.filter(v => v != null);
      if (amt == null) { let k = 0; while (k < t.length && typeof t[k] === 'string' && /^\d{1,2}(\.\d{1,2})?$/.test(t[k].trim())) k++; if (k && t.slice(k).length) t = t.slice(k); }
      if (t.length) out.push([label, amt != null ? t.slice(0, 1) : t]);
    });
  });
  return out;
}
async function plFile(f) {
  const st = $('#stM'), ext = f.name.split('.').pop().toLowerCase(); status(st, 'Leyendo ' + f.name + '…');
  try {
    let pairs = [];
    if (ext === 'xlsx') {
      await loadLib('exceljs');
      const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await f.arrayBuffer());
      pairs = plXlsxPairs(wb);
    } else if (ext === 'pdf') {
      await loadLib('pdf');
      const pdf = await pdfjsLib.getDocument({data: new Uint8Array(await f.arrayBuffer())}).promise; const pages = [];
      for (let p = 1; p <= pdf.numPages; p++) pages.push(plPdfPage((await (await pdf.getPage(p)).getTextContent()).items));
      pairs = plPdfPairs(pages);
      if (!pairs.some(Boolean)) throw new Error('el PDF no tiene texto seleccionable (¿está escaneado?)');
    } else if (ext === 'docx') {
      pairs = (await readFile(f)).blocks.flatMap(b => String(b.t).split(/\r?\n/)); pairs = plJoin(pairs).map(plPair);
    } else pairs = plJoin((await f.text()).split(/\r?\n/)).map(plPair);
    plApply(pairs, '«' + f.name + '»');
  } catch (e) { status(st, 'No se pudo leer el archivo: ' + (e.message || e), 'err'); }
}
$('#plPick').addEventListener('click', () => $('#plIn').click());
$('#plIn').addEventListener('change', e => { if (e.target.files[0]) plFile(e.target.files[0]); e.target.value = ''; });
$('#plParse').addEventListener('click', () => { const t = $('#plText').value; if (!t.trim()) { $('#plText').focus(); return; } plApply(plJoin(t.split(/\r?\n/)).map(plPair), 'el texto pegado'); });

