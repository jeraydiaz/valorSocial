/* ---- Análisis con Claude, por partes ---- */
const CHUNK = 60000, MAXCH = 20;
function makeChunks() {
  const chunks = []; let cur = '', curDocs = new Set();
  const push = () => { if (cur.trim()) chunks.push(cur); cur = ''; };
  docsNow().forEach(d => {
    let head = `\n\n### DOCUMENTO: «${d.name}»${d.tipo === 'mem' ? ' · memoria de la organización' : d.group ? ' · entrevista · grupo de interés que habla: ' + d.group : ' · entrevista'}\n`, lastH = null;
    cur += head;
    d.blocks.forEach(b => {
      let line = (b.h && b.h !== lastH ? `\n[Apartado: ${b.h}]\n` : '') + b.t + '\n'; lastH = b.h;
      if (cur.length + line.length > CHUNK) { push(); cur = head.replace('###', '### (continuación)') + (b.h ? `[Apartado: ${b.h}]\n` : ''); }
      if (line.length > CHUNK) line = line.slice(0, CHUNK - 200);
      cur += line;
    });
  });
  push();
  return chunks;
}
function aiPrompt(chunk, i, n) {
  const mem = S.mode === 'mem';
  const cat = VAD.map(v => `${v.c} | ${v.n} | output: ${v.o} (${v.u}) | grupos por defecto: ${v.st.join(', ')}`).join('\n');
  const rest = RESTO.map(r => `${r.c} | ${r.n} | ${r.tr}`).join('\n');
  return `Eres experto en contabilidad social con la metodología del Valor Social Integrado (VSI, modelo poliédrico de Retolaza, San-José y Ruiz-Roqueñi). Lee ${mem ? 'la memoria de una organización' : 'las entrevistas a los grupos de interés de una organización'} y extrae las variables de valor del Vademécum que se pueden monetizar.${n > 1 ? ` Esta es la parte ${i + 1} de ${n}; analiza solo el texto que se te da.` : ''}

CRITERIOS DEL VADEMÉCUM
${CRITERIOS.map(c => '- ' + c[0] + ': ' + c[1]).join('\n')}

CATÁLOGO DE VARIABLES (usa solo estos códigos)
${cat}

CONCEPTOS NO MONETIZABLES DE FORMA AUTÓNOMA (resto)
${rest}

GRUPOS DE INTERÉS VÁLIDOS: ${groups().join(' | ')}

DOCUMENTOS
${chunk}

INSTRUCCIONES
1. Propón una variable solo si el texto describe una prestación, servicio o transferencia concreta que esa variable valora. No propongas variables por atributos (calidad, prestigio, excelencia).
2. "stakeholders": los grupos que RECIBEN el valor, elegidos de la lista de grupos válidos.
3. "citas": hasta 3 fragmentos literales (máximo 220 caracteres) copiados del texto, con el nombre exacto del documento y el apartado en que aparecen (o "" si no hay).
4. "datos": cifras del texto que sirven para cuantificar el output (por ejemplo, número de {{ia_cifras_ejemplo}}, importes), con la frase literal y su ubicación. No calcules ni inventes cifras.
5. ${mem ? '"outputs": 1 o 2 outputs medibles coherentes con la unidad de la variable. En "cantidad" pon el número que la memoria da para ese output, expresado en la unidad indicada (convierte solo magnitudes: «18,4 millones de euros» = 18400000). Si la memoria no da una cifra en esa unidad, pon null: no la calcules, no la estimes y no uses cifras de otra magnitud. En "cita" copia la frase literal de donde sale la cifra, con su documento y apartado.' : '"outputs": 1 o 2 tipos de output medibles coherentes con la unidad de la variable (sin cifras).'}
6. "relevancia": "alta" si el texto lo trata como actividad relevante o con datos, "media" o "baja" en otro caso.
7. "resto": aspectos de valor mencionados que el Vademécum considera no monetizables o que no encajan en ninguna variable, con el tratamiento propuesto.

Responde solo con JSON con esta forma:
{"variables":[{"codigo":"{{ia_codigo_ejemplo}}","stakeholders":["{{ia_grupo_ejemplo}}"],"relevancia":"alta","justificacion":"una o dos frases","citas":[{"documento":"...","apartado":"...","texto":"..."}],"datos":[{"cifra":"{{ia_cifra_ejemplo}}","unidad":"{{ia_unidad_ejemplo}}","texto":"...","documento":"...","apartado":"..."}],"outputs":[${mem ? '{"nombre":"...","unidad":"...","cantidad":{{ia_cantidad_ejemplo}},"cita":"...","documento":"...","apartado":"..."}' : '{"nombre":"...","unidad":"..."}'}]}],"resto":[{"aspecto":"...","grupo":"...","tratamiento":"..."}]}`;
}
$('#runAi').addEventListener('click', async () => {
  if (!SAMPLE) return;
  const st = $('#st1'), btn = $('#runAi');
  let chunks = makeChunks(); const cut = chunks.length > MAXCH; if (cut) chunks = chunks.slice(0, MAXCH);
  const gs = groups(), byName = Object.fromEntries(S.docs.map(d => [d.name, d])), mem = S.mode === 'mem';
  const acc = {}, resto = []; let done = 0, failed = 0, fatal = null;
  btn.disabled = true; $('#runKw').disabled = true;
  status(st, chunks.length > 1 ? `Claude está leyendo los documentos (parte 1 de ${chunks.length})…` : 'Claude está leyendo los documentos…');
  const merge = out => {
    (out && Array.isArray(out.variables) ? out.variables : []).forEach(x => {
      const v = x && byCode[x.codigo]; if (!v) return;
      const a = acc[v.c] || (acc[v.c] = {code: v.c, inc: true, st: [], score: 0, rel: 'baja', ev: [], datos: [], src: 'ia', just: '', outs: [], parts: 0});
      a.parts++;
      (Array.isArray(x.stakeholders) ? x.stakeholders : []).forEach(s => { if (gs.includes(s) && !a.st.includes(s)) a.st.push(s); });
      const rel = ['alta', 'media', 'baja'].includes(x.relevancia) ? x.relevancia : 'media', rank = {baja: 1, media: 2, alta: 3};
      if (rank[rel] > rank[a.rel]) a.rel = rel;
      if (x.justificacion && a.just.length < 400) a.just += (a.just ? ' ' : '') + String(x.justificacion);
      (Array.isArray(x.citas) ? x.citas : []).forEach(c => { const t = clip(String(c.texto || '')); if (t && a.ev.length < 6 && !a.ev.some(e => e.t === t)) { const d = byName[c.documento]; a.ev.push({t, g: d ? d.group : '', l: (String(c.documento || '').replace(/\.(docx|pdf|txt|md)$/i, '') || 'Documento') + (c.apartado ? ' · ' + c.apartado : '')}); } });
      (Array.isArray(x.datos) ? x.datos : []).forEach(dd => { if (a.datos.length < 4 && dd && (dd.cifra || dd.texto)) a.datos.push({texto: clip(String((dd.cifra ? dd.cifra + ' ' + (dd.unidad || '') + ' — ' : '') + (dd.texto || '')), 300), fuente: (String(dd.documento || '').replace(/\.(docx|pdf|txt|md)$/i, '')) + (dd.apartado ? ' · ' + dd.apartado : '')}); });
      (Array.isArray(x.outputs) ? x.outputs : []).forEach(o => { const nm = String(o.nombre || '').trim(); const q = mem ? toNum(o.cantidad) : null, prev = a.outs.find(z => norm(z.n) === norm(nm));
        const qs = q != null ? {t: clip(String(o.cita || '')), l: (String(o.documento || '').replace(/\.(docx|pdf|txt|md)$/i, '') || 'Memoria') + (o.apartado ? ' · ' + o.apartado : '')} : null;
        if (prev) { if (prev.q == null && q != null) { prev.q = q; prev.qsrc = qs; prev.auto = true; } return; }
        if (nm && a.outs.length < 2) { const no = {n: nm, u: String(o.unidad || '').trim() || v.u}; if (mem) { no.q = q; if (q != null) { no.qsrc = qs; no.auto = true; } } a.outs.push(no); } });
    });
    (out && Array.isArray(out.resto) ? out.resto : []).forEach(r => { if (r && r.aspecto && !resto.some(z => norm(z.aspecto) === norm(r.aspecto))) resto.push({aspecto: String(r.aspecto), grupo: String(r.grupo || ''), tratamiento: String(r.tratamiento || '')}); });
  };
  let next = 0;
  const worker = async () => {
    while (next < chunks.length && !fatal) {
      const i = next++;
      try { merge(await SAMPLE.json(aiPrompt(chunks[i], i, chunks.length), {modelTier: 'default'})); }
      catch (e) { if (e && (e.code === 'not_granted' || e.code === 'rate_limited')) fatal = e; else failed++; }
      done++; if (!fatal) status(st, `Claude está leyendo los documentos (${done} de ${chunks.length} partes analizadas)…`);
    }
  };
  try {
    await Promise.all([worker(), worker()]);
    if (fatal && !Object.keys(acc).length) throw fatal;
    const items = Object.values(acc).map(a => { const v = byCode[a.code]; if (!a.st.length) a.st = [...v.st]; if (!a.outs.length) a.outs = [mem ? {n: v.o, u: v.u, q: null} : {n: v.o, u: v.u}]; a.score = {alta: 6, media: 4, baja: 2}[a.rel] + a.parts; delete a.parts; return a; });
    S.prop.filter(p => p.src === 'manual' || p.custom).forEach(p => { if (!acc[p.code]) items.push(p); });
    items.sort((a, b) => b.score - a.score || a.code.localeCompare(b.code));
    S.prop = items; S.extra = resto; S.resto = []; S.analyzed = 'ia'; S.propMode = S.mode; S.filter = 'Todos'; save();
    status(st, `Claude propone ${items.length} variables a partir de ${docsNow().length} documento(s).${failed ? ` ${failed} parte(s) no se pudieron analizar.` : ''}${fatal ? ' El análisis se interrumpió por un límite de uso; la propuesta es parcial.' : ''}${cut ? ` Solo se analizaron las ${MAXCH} primeras partes: quita documentos para cubrir el resto.` : ''}`, failed || fatal || cut ? 'warn' : 'ok');
    go(2);
  } catch (e) {
    const m = e && e.code === 'not_granted' ? 'No se concedió el permiso para usar Claude. Puedes usar el análisis rápido.' : e && e.code === 'rate_limited' ? 'Se ha alcanzado el límite de uso. Espera unos minutos o usa el análisis rápido.' : 'No se pudo completar el análisis con Claude (' + (e && (e.code || e.message) || 'error') + ').';
    status(st, m, 'err');
  } finally { btn.disabled = false; $('#runKw').disabled = false; }
});

