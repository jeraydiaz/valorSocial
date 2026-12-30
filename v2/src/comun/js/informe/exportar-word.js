/* ---- Exportar Word ---- */
function dataUrlBytes(u) { const b = atob(u.split(',')[1]); const a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
function imgInfo(src) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; }); }
async function toPng(src, w, h, scale = 2) {
  const im = await imgInfo(src); w = w || im.naturalWidth || 300; h = h || im.naturalHeight || 150;
  const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(h * scale);
  const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/png')); return {data: new Uint8Array(await blob.arrayBuffer()), w, h};
}
const svgUrl = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
function edText(key) {
  const el = $(`#report [data-ed="${key}"]`); if (!el) return {paras: [], items: []};
  const items = $$('li', el).map(li => li.textContent.trim()).filter(Boolean);
  let paras = $$('p', el).map(p => p.textContent.trim()).filter(Boolean);
  if (!paras.length && !items.length) paras = el.innerText.split(/\n{1,}/).map(s => s.trim()).filter(Boolean);
  return {paras, items};
}
$('#dlDocx').addEventListener('click', async () => {
  if (!S.rep) return;
  const st = $('#st5'); status(st, 'Preparando el documento Word…');
  try {
    await loadLib('docx');
    const D = window.docx, R = S.rep;
    const {Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ImageRun, AlignmentType, ShadingType, BorderStyle, Footer, PageNumber} = D;
    const NAVY = '0F2544', GOLD = 'C9A84C', MUTED = '5B6B82';
    const P = (text, o = {}) => { const {run, ...rest} = o; return new Paragraph({spacing: {after: 120}, ...rest, children: [new TextRun({text, ...(run || {})})]}); };
    const H1 = t => new Paragraph({heading: HeadingLevel.HEADING_1, spacing: {before: 360, after: 160}, children: [new TextRun({text: t, color: NAVY, bold: true, size: 30, font: 'Georgia'})]});
    const bullets = arr => arr.map(t => new Paragraph({text: t, bullet: {level: 0}, spacing: {after: 80}}));
    const cell = (t, o = {}) => new TableCell({shading: o.fill ? {type: ShadingType.CLEAR, color: 'auto', fill: o.fill} : undefined, margins: {top: 60, bottom: 60, left: 80, right: 80},
      children: [new Paragraph({alignment: o.right ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [new TextRun({text: String(t), bold: !!o.bold, color: o.color, size: o.size || 17})]})]});
    const table = (head, rows, rightCols = []) => new Table({width: {size: 100, type: WidthType.PERCENTAGE}, rows: [
      new TableRow({tableHeader: true, children: head.map((h, i) => cell(h, {fill: NAVY, color: 'FFFFFF', bold: true, right: rightCols.includes(i)}))}),
      ...rows.map(r => new TableRow({children: r.cells.map((c, i) => cell(c, {right: rightCols.includes(i), bold: r.bold, fill: r.fill}))}))]});
    const kids = [];
    // logos
    const logoRuns = [];
    for (const l of S.logos) {
      try {
        const im = await imgInfo(l.src); const ratio = (im.naturalWidth || 2) / (im.naturalHeight || 1);
        let h = 54, w = Math.round(h * ratio); if (w > 220) { w = 220; h = Math.round(220 / ratio); }
        const raster = /^data:image\/(png|jpe?g)/i.test(l.src) ? {data: dataUrlBytes(l.src)} : await toPng(l.src, w * 2, h * 2, 1);
        logoRuns.push(new ImageRun({data: raster.data, transformation: {width: w, height: h}}), new TextRun({text: '     '}));
      } catch {}
    }
    if (logoRuns.length) kids.push(new Paragraph({children: logoRuns, spacing: {after: 480}}));
    if (R.demo) kids.push(P('EJEMPLO · CIFRAS FICTICIAS, NO USAR COMO RESULTADO', {run: {bold: true, color: 'A8630A'}}));
    kids.push(P('CONTABILIDAD SOCIAL · MODELO POLIÉDRICO VSI', {run: {color: GOLD, bold: true, size: 18}}));
    kids.push(new Paragraph({heading: HeadingLevel.TITLE, spacing: {after: 120}, children: [new TextRun({text: $('#report [data-ed="title"]').textContent.trim(), bold: true, size: 56, color: NAVY, font: 'Georgia'})]}));
    kids.push(P($('#report [data-ed="sub"]').textContent.trim(), {run: {size: 28, color: MUTED, font: 'Georgia'}}));
    kids.push(P([new Date().toLocaleDateString('es-ES', {day: 'numeric', month: 'long', year: 'numeric'}), R.org.autor, R.org.ambito, 'Proxies: Vademécum de {{vademecum_word}}'].filter(Boolean).join('  ·  '), {run: {size: 18, color: MUTED}, spacing: {after: 360}}));
    const nota = ($('#report [data-ed="nota"]') || {}).textContent; if (nota && nota.trim()) kids.push(P(nota.trim(), {run: {italics: true, color: 'A8630A', size: 20}, spacing: {after: 360}}));
    let n = 0; const sec = t => H1(String(++n).padStart(2, '0') + '  ' + t);
    kids.push(sec('Resumen ejecutivo')); edText('res').paras.forEach(p => kids.push(P(p)));
    kids.push(table(['Indicador', 'Valor', 'Descripción'], [
      {cells: ['Valor Social Integrado (VSI)', eur(R.vsi), 'VSM + VSNM'], bold: true}, {cells: ['Valor Social de Mercado (VSM)', eur(R.vsm), 'Salarios, compras, impuestos']}, {cells: ['Valor Social de No Mercado (VSNM)', eur(R.vsnm), 'Valor específico a los grupos de interés']},
      {cells: ['Ratio VSI / Ingresos', R.ratio != null ? nf2.format(R.ratio) + ' €' : 'No calculable', R.ratio != null ? 'Valor social por euro de ingresos' : 'Faltan los ingresos totales']}, {cells: ['Intervalo de valor', eur(R.vLI) + ' – ' + eur(R.vLS), 'Con los extremos de las proxies']}, {cells: ['Variables con valor', String(R.nVars), 'Grupos de interés: ' + Object.keys(R.byStake).length]}], [1]));
    const st = Object.entries(R.byStake).sort((a, b) => b[1] - a[1]);
    if (st.length) {
      kids.push(sec('Distribución del valor por grupo de interés')); edText('stake').paras.forEach(p => kids.push(P(p)));
      const pet = await toPng(svgUrl(petalSvg(st, R.vsi)), 760, 580, 2); kids.push(new Paragraph({alignment: AlignmentType.CENTER, children: [new ImageRun({data: pet.data, transformation: {width: 560, height: 427}})]}));
      const bar = barSvg(st, R.vsi), bh = 16 + st.length * 34; const bp = await toPng(svgUrl(bar), 760, bh, 2); kids.push(new Paragraph({children: [new ImageRun({data: bp.data, transformation: {width: 600, height: Math.round(600 * bh / 760)}})]}));
    }
    if (R.valued.length) {
      kids.push(sec('Cuenta de valor social')); kids.push(P('Valor = Cantidad del output × Proxy aplicada. Las filas se agrupan por el grupo de interés que recibe el valor.'));
      const rows = [];
      st.forEach(([s, v]) => { rows.push({cells: [s, '', '', '', eur(v), ''], bold: true, fill: 'F7F0DC'}); R.valued.filter(r => r.st === s).sort((a, b) => b.val - a.val).forEach(r => rows.push({cells: [r.code + ' ' + r.vr, r.out, nfq.format(r.qty) + ' ' + r.unit, eurU(r.pa) + (r.flag ? ' *' : ''), eur(r.val), r.tipo]})); });
      rows.push({cells: ['Valor Social Integrado', '', '', '', eur(R.vsi), ''], bold: true, fill: 'F3F6FA'});
      kids.push(table(['Variable de valor', 'Output', 'Cantidad', 'Proxy', 'Valor', 'Tipo'], rows, [2, 3, 4]));
      kids.push(sec('Matriz de valor por grupo de interés')); edText('matriz').paras.forEach(p => kids.push(P(p)));
      const stakes = st.map(s => s[0]); const vars = Object.values(R.byVar).sort((a, b) => b.tot - a.tot);
      kids.push(table(['Variable', ...stakes, 'Total'], [...vars.map(v => ({cells: [v.code + ' ' + v.vr, ...stakes.map(s => v.st[s] ? compactEur(v.st[s]) : '—'), compactEur(v.tot)]})), {cells: ['Total', ...stakes.map(s => compactEur(R.byStake[s])), compactEur(R.vsi)], bold: true, fill: 'F3F6FA'}], stakes.map((_, i) => i + 1).concat(stakes.length + 1)));
      kids.push(sec('Alineación con los ODS')); edText('ods').paras.forEach(p => kids.push(P(p)));
      kids.push(table(['ODS', 'Variables', 'Valor (ODS principal)'], Object.entries(R.byOds).sort((a, b) => b[1].val - a[1].val).map(([k, x]) => ({cells: [k + '. ' + ODS[k][0], Array.from(x.codes).join(', '), x.val ? eur(x.val) : 'Contribución secundaria']})), [2]));
    }
    const qs = $$('#report .r-quotes blockquote');
    if (qs.length) { kids.push(sec('Evidencias en los documentos')); qs.forEach(q => { const c = q.querySelector('cite'); const t = q.cloneNode(true); t.querySelector('cite') && t.querySelector('cite').remove(); kids.push(new Paragraph({spacing: {after: 40}, indent: {left: 360}, children: [new TextRun({text: t.textContent.trim(), italics: true, font: 'Georgia', size: 22})]})); if (c) kids.push(P(c.textContent.trim(), {indent: {left: 360}, run: {size: 16, color: MUTED}})); }); }
    kids.push(sec('Conclusiones')); const cc = edText('concl'); cc.paras.forEach(p => kids.push(P(p))); kids.push(...bullets(cc.items));
    kids.push(sec('Recomendaciones')); const rr = edText('recom'); rr.paras.forEach(p => kids.push(P(p))); kids.push(...bullets(rr.items));
    kids.push(sec('Notas metodológicas y limitaciones')); edText('metodo').paras.forEach(p => kids.push(P(p))); const ll = edText('limit'); ll.paras.forEach(p => kids.push(P(p))); kids.push(...bullets(ll.items));
    const doc = new Document({creator: 'Asistente de Valor Social', title: 'Informe de Valor Social Integrado', styles: {default: {document: {run: {font: 'Calibri', size: 21, color: '13233B'}}}},
      sections: [{properties: {page: {margin: {top: 1134, bottom: 1134, left: 1134, right: 1134}}}, footers: {default: new Footer({children: [new Paragraph({alignment: AlignmentType.RIGHT, children: [new TextRun({text: 'Informe de Valor Social Integrado · ', size: 16, color: MUTED}), new TextRun({children: [PageNumber.CURRENT], size: 16, color: MUTED})]})]})}, children: kids}]});
    const blob = await Packer.toBlob(doc);
    await saveFile('Informe_Valor_Social_' + fileSlug() + '.docx', blob, st);
  } catch (e) { console.error(e); status(st, 'No se pudo generar el Word: ' + (e.message || e), 'err'); }
});

