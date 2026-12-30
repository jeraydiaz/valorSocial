/* ================= Paso 1: documentos ================= */
const KIND = {docx: 'Word', pdf: 'PDF', txt: 'Texto', pegado: 'Texto pegado'};
function groupOpts(cur) {
  return `<option value="" ${!cur ? 'selected' : ''}>Varios / institucional</option>` + groups().map(g => `<option ${g === cur ? 'selected' : ''}>${esc(g)}</option>`).join('') + '<option value="__otro">Otro grupo…</option>';
}
function renderDocs() {
  const L = $('#docList'), mem = S.mode === 'mem', docs = docsNow();
  $('#tabEnt').setAttribute('aria-pressed', String(!mem)); $('#tabMem').setAttribute('aria-pressed', String(mem));
  $('#cntEnt').textContent = S.docs.filter(d => d.tipo === 'ent').length; $('#cntMem').textContent = S.docs.filter(d => d.tipo === 'mem').length;
  $('#dropT').textContent = mem ? 'Arrastra aquí la memoria en Word (.docx)' : 'Arrastra aquí las entrevistas en Word (.docx)';
  $('#dropS').textContent = mem ? 'Puedes subir varias memorias o informes del mismo periodo. También se aceptan PDF con texto y archivos .txt.' : 'Puedes subir varias a la vez. También se aceptan PDF con texto y archivos .txt.';
  $('#runKwT').textContent = mem ? 'Extraer variables y outputs' : 'Extraer variables de valor';
  $('#pGroupWrap').hidden = mem; $('#pName').placeholder = mem ? 'p. ej., Memoria de actividades 2024-2025' : 'p. ej., Entrevista a la asociación de vecinos';
  $('#docEmpty').textContent = mem ? 'Todavía no hay memorias.' : 'Todavía no hay entrevistas.';
  L.innerHTML = docs.map(d => {
    const heads = Array.from(new Set(d.blocks.map(b => b.h).filter(Boolean)));
    const prev = d.blocks.slice(0, 6).map(b => `${b.h ? `<b>${esc(b.h)}</b> · ` : ''}${esc(clip(b.t, 220))}`).join('<br>');
    return `<div class="card doc">
      <div class="dicon ${d.kind}" aria-hidden="true">${esc((KIND[d.kind] || 'Doc').slice(0, 4).toUpperCase())}</div>
      <div class="dmain">
        <div class="dname">${esc(d.name)}${S.demo ? ' <span class="tag">Ejemplo</span>' : ''}</div>
        <div class="dmeta">${nf0.format(d.words)} palabras · ${heads.length ? heads.length + ' apartados' : 'sin apartados detectados'} · ${esc(KIND[d.kind] || '')}</div>
        <details><summary>Ver el texto extraído</summary><div class="dprev">${heads.length ? `<p class="small muted" style="margin:0 0 6px">Apartados: ${heads.slice(0, 12).map(esc).join(' · ')}${heads.length > 12 ? '…' : ''}</p>` : ''}${prev}${d.blocks.length > 6 ? '<br><span class="muted">…</span>' : ''}</div></details>
      </div>
      ${mem ? '<div class="dgrp small muted">Memoria de la organización</div>' : `<label class="f dgrp">Grupo de interés que habla<select class="inp" data-dg="${d.id}">${groupOpts(d.group)}</select></label>`}
      <button class="x dx" data-dd="${d.id}" aria-label="Quitar ${esc(d.name)}">×</button>
    </div>`;
  }).join('');
  $('#demoNote').hidden = !S.demo;
  $('#docEmpty').hidden = !!docs.length;
  $$('[data-dg]').forEach(s => s.addEventListener('change', () => {
    const d = S.docs.find(x => x.id === s.dataset.dg);
    if (s.value === '__otro') { const box = s.parentElement; box.innerHTML = 'Grupo de interés que habla<input class="inp" placeholder="Nombre del grupo">'; const inp = $('input', box); inp.focus(); inp.addEventListener('change', () => { d.group = inp.value.trim(); save(); renderDocs(); }); return; }
    d.group = s.value; save(); renderSummary();
  }));
  $$('[data-dd]').forEach(b => b.addEventListener('click', () => { S.docs = S.docs.filter(x => x.id !== b.dataset.dd); if (!S.docs.length) S.demo = false; save(); renderDocs(); }));
  $('#pGroup').innerHTML = groupOpts('');
  renderSummary();
}
function renderSummary() {
  const docs = docsNow(), mem = S.mode === 'mem';
  const words = docs.reduce((a, d) => a + d.words, 0), by = {};
  if (!mem) docs.forEach(d => { const g = d.group || 'Sin grupo indicado'; by[g] = (by[g] || 0) + 1; });
  $('#aiHint').textContent = mem
    ? 'El asistente busca en la memoria las actividades que corresponden a variables del Vademécum y la cifra de cada output. ' + (SAMPLE ? '«Extraer con Claude» lee la memoria completa y envía su texto a Claude; el análisis rápido funciona en tu navegador.' : 'Todo el texto se procesa en tu navegador.') + ' Después validas la propuesta y se genera el informe.'
    : 'El asistente busca en las entrevistas las expresiones asociadas a cada variable del Vademécum. ' + (SAMPLE ? '«Extraer con Claude» lee las entrevistas completas y envía su texto a Claude; el análisis rápido funciona en tu navegador.' : 'Todo el texto se procesa en tu navegador.') + ' Las cantidades se rellenan después en la plantilla Excel.';
  const chunks = makeChunks().length;
  $('#ivSummary').innerHTML = `<div class="kv"><span>${mem ? 'Memorias' : 'Entrevistas'}</span><b>${docs.length}</b></div><div class="kv"><span>Palabras</span><b>${nf0.format(words)}</b></div>` +
    Object.entries(by).map(([g, c]) => `<div class="kv"><span>${esc(g)}</span><b>${c}</b></div>`).join('') +
    (SAMPLE && chunks > 1 ? `<p class="small muted" style="margin:8px 0 0">Claude leerá los documentos en ${chunks} partes.</p>` : '');
  $('#runKw').disabled = !words; $('#runAi').disabled = !words;
}
$('#clearDocs').addEventListener('click', () => { S.docs = S.docs.filter(d => d.tipo !== S.mode); if (!S.docs.length) S.demo = false; save(); renderDocs(); status($('#st1'), 'Documentos quitados.'); });
$('#demoDocs').addEventListener('click', () => { S.docs = DEMO_DOCS.map(mkDoc); S.demo = true; save(); renderDocs(); });
$('#pAdd').addEventListener('click', () => {
  const t = $('#pText').value.trim(); if (!t) { $('#pText').focus(); return; }
  if (S.demo) { S.docs = []; S.demo = false; }
  S.docs.push(mkDoc({name: $('#pName').value.trim() || 'Texto pegado ' + (S.docs.length + 1), kind: 'pegado', tipo: S.mode, group: S.mode === 'mem' || $('#pGroup').value === '__otro' ? '' : $('#pGroup').value, blocks: textBlocks(t)}));
  $('#pText').value = ''; $('#pName').value = ''; save(); renderDocs(); status($('#st1'), 'Texto añadido como documento.', 'ok');
});

