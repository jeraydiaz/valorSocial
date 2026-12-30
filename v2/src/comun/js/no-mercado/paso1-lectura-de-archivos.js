/* Lectura de archivos: se conserva la estructura de apartados para citar la ubicación */
const textBlocks = t => String(t).split(/\n\s*\n|\r?\n/).map(s => s.trim()).filter(Boolean).map(s => B('', s));
const isHeadLike = el => { const t = el.textContent.trim(); if (!t || t.length > 90 || /[.:;]$/.test(t)) return false; const strong = el.querySelector('strong,b'); return strong && strong.textContent.trim() === t; };
async function docxBlocks(buf) {
  await loadLib('mammoth');
  const r = await mammoth.convertToHtml({arrayBuffer: buf});
  const dom = new DOMParser().parseFromString('<div>' + r.value + '</div>', 'text/html');
  const out = []; let h = '';
  dom.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,tr').forEach(el => {
    const tag = el.tagName;
    if (/^H\d$/.test(tag)) { h = el.textContent.trim().slice(0, 90); return; }
    if (tag === 'TR') { const cells = Array.from(el.children).map(c => c.textContent.trim()).filter(Boolean); if (cells.length) out.push(B(h, cells.join(' | '))); return; }
    if (el.closest('table')) return;
    if (tag === 'P' && el.closest('li')) return;
    if (tag === 'P' && isHeadLike(el)) { h = el.textContent.trim(); return; }
    let t;
    if (tag === 'LI') { const c = el.cloneNode(true); c.querySelectorAll('ul,ol').forEach(x => x.remove()); t = c.textContent.trim(); } else t = el.textContent.trim();
    if (t) out.push(B(h, t));
  });
  return out;
}
async function readFile(f) {
  const ext = f.name.split('.').pop().toLowerCase();
  if (ext === 'doc') throw new Error('Formato .doc antiguo: ábrelo en Word y guárdalo como .docx.');
  if (ext === 'docx') return {kind: 'docx', blocks: await docxBlocks(await f.arrayBuffer())};
  if (ext === 'pdf') {
    await loadLib('pdf');
    const pdf = await pdfjsLib.getDocument({data: new Uint8Array(await f.arrayBuffer())}).promise; const out = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const c = await (await pdf.getPage(p)).getTextContent();
      const txt = c.items.map(i => i.str + (i.hasEOL ? '\n' : ' ')).join('');
      txt.split(/\n\s*\n/).map(s => s.replace(/\s*\n\s*/g, ' ').trim()).filter(s => s.length > 2).forEach(s => out.push(B('pág. ' + p, s)));
    }
    if (!out.length) throw new Error('El PDF no tiene texto seleccionable (¿está escaneado?).');
    return {kind: 'pdf', blocks: out};
  }
  return {kind: 'txt', blocks: textBlocks(await f.text())};
}
async function addFiles(files) {
  const st = $('#st1'); let ok = 0; const bad = [];
  if (S.demo) { S.docs = []; S.demo = false; }
  for (const f of files) {
    status(st, 'Leyendo «' + f.name + '»…');
    try {
      const r = await readFile(f);
      if (!r.blocks.length) throw new Error('No contiene texto.');
      S.docs.push(mkDoc({name: f.name, kind: r.kind, tipo: S.mode, group: '', blocks: r.blocks})); ok++;
    } catch (e) { bad.push(f.name + ': ' + (e.message || 'no se pudo leer')); }
  }
  save(); renderDocs();
  status(st, `${ok} documento(s) añadidos.${bad.length ? ' No se pudieron leer: ' + bad.join(' · ') : (S.mode === 'mem' ? '' : ' Indica en cada ficha el grupo de interés que habla.')}`, bad.length ? 'warn' : 'ok');
}
$('#pickFiles').addEventListener('click', () => $('#fileIn').click());
['Ent', 'Mem'].forEach(k => $('#tab' + k).addEventListener('click', () => { S.mode = k.toLowerCase(); save(); status($('#st1'), ''); renderDocs(); go(1); }));
$('#fileIn').addEventListener('change', e => { addFiles(Array.from(e.target.files)); e.target.value = ''; });
dropZone($('#drop'), files => addFiles(files));
function dropZone(el, fn) {
  el.addEventListener('dragover', e => { e.preventDefault(); el.classList.add('over'); });
  el.addEventListener('dragleave', () => el.classList.remove('over'));
  el.addEventListener('drop', e => { e.preventDefault(); el.classList.remove('over'); if (e.dataTransfer.files.length) fn(Array.from(e.dataTransfer.files)); });
}

