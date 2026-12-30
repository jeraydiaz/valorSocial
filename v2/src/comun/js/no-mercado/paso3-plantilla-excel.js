/* ================= Paso 3: plantilla ================= */
function syncOrg() { ['nombre:oName:mName:iName', 'periodo:oPer:mPer:iPer', 'ambito:oAmb:mAmb:iAmb', 'autor:oAut:mAut:iAut'].forEach(p => { const [k, ...ids] = p.split(':'); ids.forEach(id => { $('#' + id).value = S.org[k] || ''; }); }); $('#mIng').value = S.org.ingresos != null ? nfq.format(S.org.ingresos) : ''; }
['nombre:oName:mName:iName', 'periodo:oPer:mPer:iPer', 'ambito:oAmb:mAmb:iAmb', 'autor:oAut:mAut:iAut'].forEach(p => { const [k, ...ids] = p.split(':'); ids.forEach(id => { const el = $('#' + id); el.value = S.org[k] || ''; el.addEventListener('input', () => { S.org[k] = el.value; ids.forEach(o => { if (o !== id) $('#' + o).value = el.value; }); save(); }); }); });
$('#mIng').value = S.org.ingresos != null ? nfq.format(S.org.ingresos) : '';
$('#mIng').addEventListener('input', e => { S.org.ingresos = toNum(e.target.value); save(); });
function planRows() {
  const rows = [];
  S.prop.filter(p => p.inc).forEach(p => {
    const v = vinfo(p);
    p.outs.filter(o => o.n.trim()).forEach((o, j) => p.st.forEach(st => rows.push({
      id: `${p.code}-${j + 1}-${norm(st).replace(/[^a-z]/g, '').slice(0, 4).toUpperCase()}`, code: p.code, st, vr: v.n, out: o.n, unit: o.u || v.u,
      q: S.propMode === 'mem' && st === p.st[0] && o.q != null ? o.q : null, pa: S.propMode === 'mem' && p.pa != null ? p.pa : null,
      px: v.px, li: v.li, ce: v.ce, ls: v.ls, pu: v.pu, tipo: v.t, ods: (v.ods || []).join(', '), cau: v.cau, dato: (p.datos || []).map(x => x.texto + (x.fuente ? ' [' + x.fuente + ']' : '')).join('\n')
    })));
  });
  return rows;
}
function renderStep3() {
  const rows = planRows();
  $('#memNote3').hidden = S.propMode !== 'mem'; $('#toInt').hidden = !(S.nmData && !S.nmData.fromMem);
  $('#dlXlsx').disabled = !rows.length;
  if (!rows.length) { $('#sheetPrev').innerHTML = '<p style="padding:14px;margin:0" class="muted">No hay variables incluidas. Vuelve al paso 2.</p>'; return; }
  const shown = rows.slice(0, 8);
  $('#sheetPrev').innerHTML = `<table><thead><tr><th>Código</th><th>Grupo de interés</th><th>Variable de valor</th><th>Output</th><th>Unidad</th><th>Cantidad</th><th>Centroide</th><th>Proxy aplicada</th><th>Valor (€)</th></tr></thead><tbody>${shown.map(r => `<tr><td class="mono">${esc(r.code)}</td><td>${esc(r.st)}</td><td>${esc(r.vr)}</td><td>${esc(r.out)}</td><td>${esc(r.unit)}</td><td class="fill"></td><td class="num">${r.ce != null ? nf2.format(r.ce) : '—'}</td><td class="fill num">${r.ce != null ? nf2.format(r.ce) : ''}</td><td class="num muted">= cantidad × proxy</td></tr>`).join('')}${rows.length > 8 ? `<tr><td colspan="9" class="muted">… y ${rows.length - 8} filas más</td></tr>` : ''}</tbody></table>`;
}
const C = {navy: 'FF0F2544', gold: 'FFC9A84C', fill: 'FFFFF2CC', line: 'FFD6DEE9', sunk: 'FFF3F6FA', white: 'FFFFFFFF', blue: 'FF2D6CA2', goldsoft: 'FFF7F0DC'};
const thin = {style: 'thin', color: {argb: C.line}};
const BORDER = {top: thin, left: thin, bottom: thin, right: thin};
function headStyle(cell) { cell.font = {bold: true, color: {argb: C.white}, size: 10}; cell.fill = {type: 'pattern', pattern: 'solid', fgColor: {argb: C.navy}}; cell.alignment = {wrapText: true, vertical: 'middle'}; cell.border = BORDER; }
async function buildXlsx() {
  await loadLib('exceljs');
  const rows = planRows();
  const wb = new ExcelJS.Workbook(); wb.creator = 'Asistente de Valor Social'; wb.created = new Date();
  // Instrucciones
  const wi = wb.addWorksheet('Instrucciones', {properties: {tabColor: {argb: C.gold}}});
  wi.getColumn(1).width = 30; wi.getColumn(2).width = 110;
  wi.addRow(['Plantilla de Contabilidad Social · Valor Social Integrado (VSI)']).font = {bold: true, size: 16, color: {argb: C.navy}};
  wi.addRow(['Generada con el Asistente de Valor Social a partir de los documentos de la organización y del Vademécum de variables {{vademecum_nombre}}.']);
  wi.addRow([]);
  const steps = [['1. Organización', 'Completa los datos de la hoja «Organización», en especial los ingresos totales del periodo (necesarios para el ratio VSI/Ingresos).'],
    ['2. Cantidad', 'En «Plantilla VSI», escribe en la columna amarilla «Cantidad» el output observado del periodo en la unidad indicada. La columna «Dato localizado en los documentos» recoge las cifras encontradas como ayuda: compruébalas antes de usarlas. Deja la cantidad vacía si no hay dato: el informe la mostrará como pendiente.'],
    ['3. Proxy aplicada', 'La columna «Proxy aplicada» viene con el centroide del Vademécum. Sustitúyelo si dispones de un precio contractual observado o de una tarifa comparable del territorio y del periodo, y anota la fuente.'],
    ['4. Control', 'La columna «Control de la proxy» avisa si la proxy aplicada queda fuera del intervalo inferior–superior del Vademécum. En ese caso, justifícalo en «Fuente o justificación».'],
    ['5. Tipo de valor', 'VSM: valor captado por la contabilidad (salarios, compras, impuestos). VSNM: valor específico generado fuera del mercado. Puedes cambiarlo si la naturaleza de la transacción lo requiere.'],
    ['6. Filas nuevas', 'Puedes duplicar filas para desglosar un output (por ejemplo, por modalidad o {{ejemplo_desglose}}). Mantén el código de la variable y rellena todas las columnas amarillas.'],
    ['7. Informe', 'Guarda el archivo en formato .xlsx y súbelo en el paso «Plantilla Excel» de la pantalla 2 (Valor de No Mercado) del Asistente; el informe se genera en la pantalla 3.']];
  steps.forEach(s => { const r = wi.addRow(s); r.getCell(1).font = {bold: true, color: {argb: C.navy}}; r.alignment = {wrapText: true, vertical: 'top'}; });
  wi.addRow([]);
  wi.addRow(['Criterios metodológicos del Vademécum']).font = {bold: true, size: 13, color: {argb: C.navy}};
  CRITERIOS.forEach(c => { const r = wi.addRow(c); r.getCell(1).font = {bold: true}; r.alignment = {wrapText: true, vertical: 'top'}; });
  wi.addRow([]);
  const lg = wi.addRow(['Leyenda', 'Celdas amarillas: a rellenar por la organización. Celdas grises: referencias del Vademécum (no modificar).']);
  lg.getCell(1).font = {bold: true}; lg.getCell(2).fill = {type: 'pattern', pattern: 'solid', fgColor: {argb: C.fill}};
  // Organización
  const wo = wb.addWorksheet('Organización', {properties: {tabColor: {argb: C.navy}}});
  wo.getColumn(1).width = 34; wo.getColumn(2).width = 60;
  wo.addRow(['Datos de la organización']).font = {bold: true, size: 14, color: {argb: C.navy}};
  wo.addRow(['Rellena las celdas amarillas.']); wo.addRow([]);
  const orgRows = [['Nombre de la organización', S.org.nombre || ''], ['Periodo analizado', S.org.periodo || ''], ['Ámbito territorial', S.org.ambito || ''], ['Responsable del informe', S.org.autor || ''], ['Ingresos totales del periodo (€)', null], ['Fecha de cierre de los datos', '']];
  orgRows.forEach(r => { const row = wo.addRow(r); row.getCell(1).font = {bold: true}; const c = row.getCell(2); c.fill = {type: 'pattern', pattern: 'solid', fgColor: {argb: C.fill}}; c.border = BORDER; });
  wo.getCell('B8').numFmt = '#,##0.00 "€"';
  wo.getCell('B8').dataValidation = {type: 'decimal', operator: 'greaterThanOrEqual', allowBlank: true, formulae: [0], showErrorMessage: true, errorTitle: 'Valor no válido', error: 'Escribe un importe en euros (número mayor o igual que 0).'};
  wo.getCell('B8').note = 'Ingresos totales del periodo según las cuentas anuales. No se estima: si no está disponible, déjalo vacío y el informe omitirá el ratio VSI/Ingresos.';
  // Plantilla VSI
  const ws = wb.addWorksheet('Plantilla VSI', {properties: {tabColor: {argb: C.gold}}, views: [{state: 'frozen', xSplit: 4, ySplit: 4}]});
  const COLS = [['ID', 13], ['Código', 8], ['Grupo de interés', 20], ['Variable de valor', 34], ['Output', 34], ['Unidad de medida', 16], ['Cantidad', 14], ['Dato localizado en los documentos', 40], ['Proxy de referencia (Vademécum)', 46], ['Ref. inferior (€/u)', 12], ['Centroide (€/u)', 12], ['Ref. superior (€/u)', 12], ['Proxy aplicada (€/u)', 13], ['Fuente o justificación de la proxy aplicada', 38], ['Valor (€)', 17], ['Tipo de valor', 10], ['ODS', 9], ['Control de la proxy', 24], ['Cautela del Vademécum', 50], ['Observaciones', 30]];
  COLS.forEach(([, w], i) => ws.getColumn(i + 1).width = w);
  ws.mergeCells('A1:T1'); ws.getCell('A1').value = 'Cuenta de Valor Social Integrado · ' + (S.org.nombre || 'Organización') + (S.org.periodo ? ' · ' + S.org.periodo : '');
  ws.getCell('A1').font = {bold: true, size: 14, color: {argb: C.navy}};
  ws.mergeCells('A2:T2'); ws.getCell('A2').value = 'Rellena las columnas amarillas (Cantidad, Proxy aplicada, Fuente, Tipo de valor y Observaciones). El valor se calcula como Cantidad × Proxy aplicada.';
  ws.getCell('A2').font = {italic: true, color: {argb: 'FF56667D'}};
  const hr = ws.getRow(4); COLS.forEach(([h], i) => { hr.getCell(i + 1).value = h; headStyle(hr.getCell(i + 1)); }); hr.height = 32;
  const FILLC = [7, 13, 14, 16, 20], REFC = [8, 9, 10, 11, 12, 19];
  rows.forEach((r, k) => {
    const n = 5 + k, row = ws.getRow(n);
    const vals = [r.id, r.code, r.st, r.vr, r.out, r.unit, r.q, r.dato || '', r.px, r.li, r.ce, r.ls, r.pa != null ? r.pa : r.ce, r.pa != null ? 'Proxy fijada por la organización' : r.ce != null ? 'Centroide del Vademécum (' + r.code + ')' : '', null, r.tipo, r.ods, null, r.cau, ''];
    vals.forEach((v, i) => { if (v !== null && v !== undefined) row.getCell(i + 1).value = v; });
    row.getCell(15).value = {formula: `IF(AND(ISNUMBER(G${n}),ISNUMBER(M${n})),G${n}*M${n},"")`, result: ''};
    row.getCell(18).value = {formula: `IF(NOT(ISNUMBER(M${n})),"Falta proxy",IF(NOT(ISNUMBER(J${n})),"Proxy propia: justificar",IF(OR(M${n}<J${n},M${n}>L${n}),"Fuera del intervalo: justificar","Dentro del intervalo")))`, result: r.ce != null ? 'Dentro del intervalo' : 'Falta proxy'};
    for (let i = 1; i <= 20; i++) { const c = row.getCell(i); c.border = BORDER; c.alignment = {wrapText: true, vertical: 'top'}; c.font = {size: 10}; }
    FILLC.forEach(i => row.getCell(i).fill = {type: 'pattern', pattern: 'solid', fgColor: {argb: C.fill}});
    REFC.forEach(i => { row.getCell(i).fill = {type: 'pattern', pattern: 'solid', fgColor: {argb: C.sunk}}; row.getCell(i).font = {size: 9.5, color: {argb: 'FF56667D'}}; });
    [10, 11, 12, 13].forEach(i => row.getCell(i).numFmt = '#,##0.00');
    row.getCell(7).numFmt = '#,##0.##'; row.getCell(15).numFmt = '#,##0.00 "€"'; row.getCell(15).font = {size: 10, bold: true};
    row.getCell(2).font = {size: 10, bold: true, color: {argb: C.blue}};
    row.getCell(7).dataValidation = {type: 'decimal', operator: 'greaterThanOrEqual', allowBlank: true, formulae: [0], showErrorMessage: true, errorTitle: 'Cantidad no válida', error: 'Escribe un número mayor o igual que 0 en la unidad indicada.'};
    row.getCell(13).dataValidation = {type: 'decimal', operator: 'greaterThanOrEqual', allowBlank: true, formulae: [0], showErrorMessage: true, errorTitle: 'Proxy no válida', error: 'Escribe el valor unitario en euros.'};
    row.getCell(16).dataValidation = {type: 'list', allowBlank: false, formulae: ['"VSM,VSNM"'], showErrorMessage: true, errorTitle: 'Tipo no válido', error: 'Elige VSM o VSNM.'};
  });
  const last = 4 + rows.length, t = last + 2;
  const sums = [['Valor Social de Mercado (VSM)', `SUMIF(P5:P${last},"VSM",O5:O${last})`], ['Valor Social de No Mercado (VSNM)', `SUMIF(P5:P${last},"VSNM",O5:O${last})`], ['Valor Social Integrado (VSI)', `SUM(O5:O${last})`], ['Ratio VSI / Ingresos', `IF(ISNUMBER('Organización'!B8),IF('Organización'!B8>0,O${t + 2}/'Organización'!B8,""),"")`]];
  sums.forEach(([l, f], k) => {
    const row = ws.getRow(t + k); row.getCell(4).value = l; row.getCell(4).font = {bold: true, color: {argb: C.navy}};
    const c = row.getCell(15); c.value = {formula: f, result: ''}; c.font = {bold: true}; c.numFmt = k === 3 ? '0.00' : '#,##0.00 "€"';
    c.fill = {type: 'pattern', pattern: 'solid', fgColor: {argb: C.goldsoft}}; c.border = BORDER;
  });
  ws.autoFilter = {from: 'A4', to: 'T' + last};
  // Evidencias
  const we = wb.addWorksheet('Evidencias documentos');
  [10, 40, 12, 90, 50, 20].forEach((w, i) => we.getColumn(i + 1).width = w);
  const eh = we.addRow(['Código', 'Variable de valor', 'Tipo', 'Fragmento del documento', 'Documento · apartado', 'Grupo que habla']); eh.eachCell(headStyle);
  S.prop.filter(p => p.inc).forEach(p => { (p.datos || []).forEach(x => { const r = we.addRow([p.code, vinfo(p).n, 'Dato', x.texto, x.fuente, '']); r.alignment = {wrapText: true, vertical: 'top'}; }); (p.ev || []).forEach(e => { const r = we.addRow([p.code, vinfo(p).n, 'Evidencia', e.t, e.l, e.g || '']); r.alignment = {wrapText: true, vertical: 'top'}; }); });
  // Vademécum
  const wv = wb.addWorksheet('Vademécum');
  const vh = ['Código', 'Área', 'Variable de valor tipo', 'Output tipo', 'Unidad de medida', 'Inferior (€/u)', 'Centroide (€/u)', 'Superior (€/u)', 'Unidad de la proxy', '{{cabecera_proxy}}', 'Cautela', 'Grupos por defecto', 'Tipo', 'ODS'];
  [8, 18, 40, 38, 18, 11, 11, 11, 18, 60, 60, 26, 7, 8].forEach((w, i) => wv.getColumn(i + 1).width = w);
  const vr = wv.addRow(vh); vr.eachCell(headStyle);
  VAD.forEach(v => { const r = wv.addRow([v.c, v.a, v.n, v.o, v.u, v.li, v.ce, v.ls, v.pu, v.px, v.cau, v.st.join(', '), v.t, v.ods.join(', ')]); r.alignment = {wrapText: true, vertical: 'top'}; [6, 7, 8].forEach(i => r.getCell(i).numFmt = '#,##0.00'); });
  wv.addRow([]); wv.addRow(['Resto: conceptos no monetizables de forma autónoma']).font = {bold: true, color: {argb: C.navy}};
  RESTO.forEach(r => wv.addRow([r.c, '', r.n, r.tr]).alignment = {wrapText: true, vertical: 'top'});
  // Metadatos ocultos (para reconstruir el informe)
  const wm = wb.addWorksheet('_meta'); wm.state = 'veryHidden';
  const meta = JSON.stringify({v: 1, created: new Date().toISOString(), org: S.org, items: S.prop.filter(p => p.inc).map(p => ({code: p.code, name: p.name, custom: !!p.custom, st: p.st, rel: p.rel, just: p.just, ev: (p.ev || []).slice(0, 4), datos: (p.datos || []).slice(0, 3)})), resto: S.extra.length ? S.extra.map(r => ({n: r.aspecto, g: r.grupo, tr: r.tratamiento})) : S.resto.map(r => ({n: r.n, g: r.ev[0] ? r.ev[0].g : '', tr: r.tr}))});
  for (let i = 0, k = 1; i < meta.length; i += 30000, k++) wm.getCell('A' + k).value = meta.slice(i, i + 30000);
  return wb.xlsx.writeBuffer();
}
$('#dlXlsx').addEventListener('click', async () => {
  const st = $('#st3'); status(st, 'Preparando la plantilla…');
  try {
    const buf = await buildXlsx();
    const name = 'Plantilla_VSI_' + ((S.org.nombre || 'organizacion').replace(/[^\p{L}\p{N}]+/gu, '_').slice(0, 40)) + '.xlsx';
    await saveFile(name, new Blob([buf], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}), st);
  } catch (e) { status(st, 'No se pudo generar el Excel: ' + (e.message || e), 'err'); }
});

