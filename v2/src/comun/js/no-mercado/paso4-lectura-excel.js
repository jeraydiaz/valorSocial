/* ================= Paso 4: lectura del Excel ================= */
const cellVal = v => {
  if (v == null) return null;
  if (v instanceof Date) return v.toLocaleDateString('es-ES');
  if (typeof v === 'object') {
    if ('result' in v) return v.result ?? null;
    if (v.richText) return v.richText.map(t => t.text).join('');
    if ('text' in v) return v.text;
    if (v.error) return null;
    return null;
  }
  return v;
};
const toNum = v => {
  v = cellVal(v);
  if (typeof v === 'number') return isFinite(v) ? v : null;
  if (typeof v !== 'string') return null;
  let s = v.replace(/[€\s ]/g, '');
  if (!s) return null;
  if (s.includes(',') && s.includes('.')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (s.includes(',')) s = s.replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = parseFloat(s); return isFinite(n) ? n : null;
};
const toStr = v => { v = cellVal(v); return v == null ? '' : String(v).trim(); };
const HMAP = [['id', 'id'], ['codigo', 'code'], ['grupo', 'st'], ['variable', 'vr'], ['output', 'out'], ['unidad', 'unit'], ['cantidad', 'qty'], ['dato localizado', 'dato'], ['proxy de referencia', 'px'], ['ref. inferior', 'li'], ['centroide', 'ce'], ['ref. superior', 'ls'], ['proxy aplicada', 'pa'], ['fuente', 'src'], ['valor', 'val'], ['tipo', 'tipo'], ['ods', 'ods'], ['control', 'chk'], ['cautela', 'cau'], ['observaciones', 'obs']];
async function parseXlsx(buf) {
  await loadLib('exceljs');
  const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf);
  let ws = wb.getWorksheet('Plantilla VSI'), hdr = 0, map = {};
  const findHdr = w => { for (let r = 1; r <= Math.min(20, w.rowCount); r++) { const row = w.getRow(r); let has = false; row.eachCell((c) => { if (norm(toStr(c.value)) === 'cantidad') has = true; }); if (has) return r; } return 0; };
  if (!ws || !(hdr = findHdr(ws))) { ws = null; wb.eachSheet(w => { if (!ws) { const h = findHdr(w); if (h) { ws = w; hdr = h; } } }); }
  if (!ws) throw new Error('No encuentro la hoja «Plantilla VSI» con la columna «Cantidad». ¿Es la plantilla generada en el paso 3?');
  ws.getRow(hdr).eachCell((c, col) => { const h = norm(toStr(c.value)); for (const [k, f] of HMAP) { if (h.startsWith(k) && !(f in map)) { map[f] = col; break; } } });
  if (!map.qty || !map.pa) throw new Error('Faltan las columnas «Cantidad» o «Proxy aplicada» en la hoja.');
  const rows = [];
  for (let r = hdr + 1; r <= ws.rowCount; r++) {
    const row = ws.getRow(r), g = f => map[f] ? row.getCell(map[f]).value : null;
    const vr = toStr(g('vr')), code = toStr(g('code')).toUpperCase();
    if (!vr && !code) continue;
    if (!code && /^(total|valor social|vsi|ratio)/.test(norm(vr))) continue;
    const cat = byCode[code];
    rows.push({code, st: toStr(g('st')) || (cat ? cat.st[0] : 'Sin grupo'), vr: vr || (cat ? cat.n : code), out: toStr(g('out')) || (cat ? cat.o : ''), unit: toStr(g('unit')) || (cat ? cat.u : ''),
      qty: toNum(g('qty')), pa: toNum(g('pa')), li: toNum(g('li')) ?? (cat ? cat.li : null), ce: toNum(g('ce')) ?? (cat ? cat.ce : null), ls: toNum(g('ls')) ?? (cat ? cat.ls : null),
      src: toStr(g('src')), tipo: /^vsm$/i.test(toStr(g('tipo'))) ? 'VSM' : /^vsnm$/i.test(toStr(g('tipo'))) ? 'VSNM' : (cat ? cat.t : 'VSNM'),
      ods: (toStr(g('ods')).match(/\d+/g) || (cat ? cat.ods.map(String) : [])).map(Number).filter(n => n >= 1 && n <= 17), obs: toStr(g('obs'))});
  }
  const org = {nombre: '', periodo: '', ambito: '', autor: '', ingresos: null, fecha: ''};
  const wo = wb.getWorksheet('Organización') || wb.getWorksheet('Organizacion');
  if (wo) wo.eachRow(row => { const l = norm(toStr(row.getCell(1).value)), v = row.getCell(2).value; if (l.startsWith('nombre')) org.nombre = toStr(v); else if (l.startsWith('periodo')) org.periodo = toStr(v); else if (l.startsWith('ambito')) org.ambito = toStr(v); else if (l.startsWith('responsable')) org.autor = toStr(v); else if (l.startsWith('ingresos')) org.ingresos = toNum(v); else if (l.startsWith('fecha')) org.fecha = toStr(v); });
  let meta = null; const wm = wb.getWorksheet('_meta');
  if (wm) { let s = ''; for (let k = 1; k <= wm.rowCount; k++) s += toStr(wm.getCell('A' + k).value); try { meta = JSON.parse(s); } catch { meta = null; } }
  return computeRep(rows, org, meta, false);
}
function computeRep(rows, org, meta, demo) {
  const valued = [], pending = [], flags = [];
  rows.forEach(r => {
    if (r.qty != null && r.pa != null) {
      r.val = r.qty * r.pa;
      r.vLI = r.qty * (r.li != null ? Math.min(r.li, r.pa) : r.pa);
      r.vLS = r.qty * (r.ls != null ? Math.max(r.ls, r.pa) : r.pa);
      if (r.li != null && r.ls != null && (r.pa < r.li - 1e-9 || r.pa > r.ls + 1e-9)) { r.flag = true; flags.push(r); }
      valued.push(r);
    } else pending.push(r);
  });
  const sum = (a, f) => a.reduce((s, r) => s + (f ? f(r) : r.val), 0);
  const vsm = sum(valued.filter(r => r.tipo === 'VSM')), vsnm = sum(valued.filter(r => r.tipo !== 'VSM'));
  const byStake = {}; valued.forEach(r => { byStake[r.st] = (byStake[r.st] || 0) + r.val; });
  const varKey = r => r.code + '|' + r.vr;
  const byVar = {}; valued.forEach(r => { const k = varKey(r); (byVar[k] = byVar[k] || {code: r.code, vr: r.vr, tot: 0, st: {}}); byVar[k].tot += r.val; byVar[k].st[r.st] = (byVar[k].st[r.st] || 0) + r.val; });
  const byOds = {}; valued.forEach(r => { r.ods.forEach((o, i) => { const x = byOds[o] || (byOds[o] = {val: 0, codes: new Set()}); if (i === 0) x.val += r.val; x.codes.add(r.code); }); });
  return {rows, valued, pending, flags, org, meta, demo, vsm, vsnm, vsi: vsm + vsnm, vLI: sum(valued, r => r.vLI), vLS: sum(valued, r => r.vLS), byStake, byVar, byOds, ratio: org.ingresos > 0 ? (vsm + vsnm) / org.ingresos : null, nVars: new Set(valued.map(varKey)).size};
}

let pendingRep = null;
async function onXlsx(file) {
  const st = $('#st4'); status(st, 'Leyendo ' + file.name + '…');
  try {
    const rep = await parseXlsx(await file.arrayBuffer());
    if (!rep.rows.length) throw new Error('La hoja no contiene filas de variables.');
    if (!rep.valued.length) status(st, 'La plantilla no tiene todavía ninguna fila con cantidad y proxy: no hay Valor de No Mercado que calcular.', 'warn');
    else status(st, `Plantilla leída: ${rep.valued.length} filas valoradas y ${rep.pending.length} pendientes. Valor de No Mercado: ${eur(rep.vsnm)}${rep.vsm ? ' (más ' + eur(rep.vsm) + ' en filas de tipo VSM)' : ''}. Continúa a la pantalla 3 para generar el informe.`, 'ok');
    setNm({rows: rep.rows, org: rep.org, meta: rep.meta, fromMem: false, sinDato: []}); S.inc.n = true; save(); $('#toInt').hidden = false;
    const nm = nmCalc(); $('#scrNd').textContent = nm ? 'Calculado: ' + compactEur(nm.vsnm + nm.vsmTpl) : 'Entrevistas o memorias'; $('.scr[data-scr="n"]').classList.toggle('done', !!nm);
  } catch (e) { status(st, 'No se pudo leer la plantilla: ' + (e.message || e), 'err'); }
}
function askKeepEdits(st = $('#st4')) {
  st.innerHTML = 'Tienes textos editados de un informe anterior. <button class="btn sm" id="keepE">Mantener mis textos</button> <button class="btn sm" id="dropE">Regenerar los textos</button>';
  $('#keepE').onclick = () => { showRep(pendingRep); status(st, 'Informe actualizado manteniendo tus textos.', 'ok'); };
  $('#dropE').onclick = () => { S.edits = {}; save(); showRep(pendingRep); status(st, 'Informe actualizado con textos nuevos.', 'ok'); };
}
$('#pickX').addEventListener('click', () => $('#xIn').click());
$('#xIn').addEventListener('change', e => { if (e.target.files[0]) onXlsx(e.target.files[0]); e.target.value = ''; });
dropZone($('#drop2'), files => { const f = files.find(f => /\.xlsx$/i.test(f.name)); if (f) onXlsx(f); else status($('#st4'), 'Sube un archivo .xlsx.', 'err'); });
$('#newX').addEventListener('click', () => { renderInt(); genReport(); });
