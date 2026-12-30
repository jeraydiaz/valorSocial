const docLabel = (d, h) => d.name.replace(/\.(docx|pdf|txt|md)$/i, '') + (h ? ' · ' + h : '');
/* Cifra del output en una frase: número pegado a la unidad de la variable */
const UQ = [[/equivalente|plaza-mes|estudiante-ano|paquete/, null], [/euro/, 'euros|eur|€', 1], [/ects/, 'creditos(?: ects)?|ects', 1], [/hora/, 'horas(?:-participante)?|h', 1],
  [/tco/, 'tco2e?|t co2e?|toneladas de co2e?(?: equivalente)?', 1], [/tonelada/, 'toneladas|t', 1], [/m³|m3/, 'metros cubicos|m3|m³', 1], [/hectarea/, 'hectareas|ha', 1], [/kilogramo/, 'kilogramos|kilos|kg', 1],
  [/visualizaciones/, 'visualizaciones|reproducciones', 0.001], [/descarga/, 'descargas', 1], [/sesion/, 'sesiones', 1],
  [/participacion|asistencia|asistente|visita|entrada/, 'asistentes|asistencias|participantes|participaciones|visitantes|visitas|entradas|espectadores', 1],
  [/persona-curso/, 'internos(?: matriculados)?|personas internas|reclusos', 1], [/mes/, 'meses', 1], [/dia/, 'dias', 1], [/plaza/, 'plazas(?: de practicas)?|estudiantes en practicas', 1],
  [/doctorando/, 'doctorandos', 1], [/^insercion$/, 'inserciones(?: laborales)?|contrataciones|egresados contratados|personas contratadas', 1], [/^participante$/, 'participantes', 1],
  [/proyecto/, 'proyectos(?: emprendedores)?|spin-offs?|startups', 1], [/estancia/, 'movilidades|estancias', 1], [/catedra/, 'catedras', 1], [/licencia/, 'licencias|patentes', 1], [/ejemplar/, 'ejemplares', 1],
  [/prueba|presentacion/, 'pruebas|examenes', 1], [/memoria/, 'memorias', 1], [/constitucion|empresa/, 'empresas(?: creadas| constituidas)?', 1], [/contacto/, 'contactos', 1], [/candidatura/, 'candidaturas', 1],
  [/consulta/, 'consultas', 1], [/recolocacion/, 'recolocaciones', 1], [/inscripcion/, 'inscripciones', 1], [/pieza/, 'piezas|obras', 1], [/acceso/, 'accesos', 1]];
function qtyFrom(v, s) {
  const m = v.qx ? [null, v.qx, 1] : UQ.find(x => x[0].test(norm(v.u))); if (!m || !m[1]) return null;
  const r = new RegExp('(\\d{1,3}(?:\\.\\d{3})+|\\d+)(?:,(\\d+))?\\s*(millones|millon|mil)?\\s*(?:de\\s+)?(?:' + m[1] + ')(?![a-z0-9])').exec(norm(s)); if (!r) return null;
  let n = parseFloat(r[1].replace(/\./g, '') + (r[2] ? '.' + r[2] : ''));
  if (r[3]) n *= r[3] === 'mil' ? 1e3 : 1e6;
  return Math.round(n * m[2] * 100) / 100;
}
function analyzeKw() {
  const res = {}, rres = {}, mem = S.mode === 'mem';
  docsNow().forEach((d, di) => {
    d.blocks.forEach(b => splitS(b.t).forEach(s => {
      const ns = norm(s);
      COMP.forEach(({v, kws}) => {
        let hit = null;
        for (const k of kws) if (k.re.test(ns) && (!hit || k.w > hit.w)) hit = k;
        if (!hit) return;
        const r = res[v.c] || (res[v.c] = {score: 0, cand: [], docs: new Set(), seen: new Set(), groups: {}});
        const key = di + '|' + hit.t;
        if (!r.seen.has(key)) { r.seen.add(key); r.score += hit.w; }
        r.docs.add(d.id); if (d.group) r.groups[d.group] = (r.groups[d.group] || 0) + 1;
        if (r.cand.length < 40 && !r.cand.some(e => e.t === clip(s))) r.cand.push({t: clip(s), g: d.group, l: docLabel(d, b.h), w: hit.w, f: hasFig(s), q: mem ? qtyFrom(v, s) : null});
      });
      COMPR.forEach(({r, kws}) => {
        if (!kws.some(re => re.test(ns))) return;
        const x = rres[r.c] || (rres[r.c] = {c: r.c, n: r.n, tr: r.tr, ev: []});
        if (x.ev.length < 2) x.ev.push({t: clip(s, 200), g: d.group || docLabel(d, b.h)});
      });
    }));
  });
  const old = S.prop.filter(p => p.src === 'manual' || p.custom);
  const items = Object.entries(res).filter(([, r]) => r.score >= 2).map(([c, r]) => {
    const v = byCode[c];
    const ev = r.cand.slice().sort((a, b) => (b.w - a.w) || (b.f - a.f)).slice(0, 5).map(({t, g, l}) => ({t, g, l}));
    const datos = r.cand.filter(e => e.f && e.w === 2).slice(0, 3).map(e => ({texto: e.t, fuente: e.l}));
    const out = {n: v.o, u: v.u};
    if (mem) { const h = r.cand.slice().sort((a, b) => b.w - a.w).find(e => e.q != null); out.q = h ? h.q : null; if (h) { out.qsrc = {t: h.t, l: h.l}; out.auto = true; } }
    return {code: c, inc: true, st: [...v.st], score: r.score, rel: r.score >= 5 ? 'alta' : r.score >= 3 ? 'media' : 'baja', ev, datos, ndocs: r.docs.size, men: r.groups, src: 'auto', just: '', outs: [out]};
  }).sort((a, b) => b.score - a.score || a.code.localeCompare(b.code));
  old.forEach(p => { if (!items.some(i => i.code === p.code)) items.push(p); });
  S.prop = items; S.resto = Object.values(rres); S.extra = []; S.analyzed = 'kw'; S.propMode = S.mode; S.filter = 'Todos'; save();
  return items.length;
}
$('#runKw').addEventListener('click', () => {
  const n = analyzeKw();
  const nq = S.prop.reduce((x, p) => x + p.outs.filter(o => o.q != null).length, 0);
  status($('#st1'), n ? `Se proponen ${n} variables de valor.${S.mode === 'mem' ? ` Se ha localizado la cantidad de ${nq} outputs.` : ''}` : 'No se han encontrado expresiones asociadas a variables del Vademécum. Puedes añadirlas manualmente en el paso 2.', n ? 'ok' : 'warn');
  go(2);
});

