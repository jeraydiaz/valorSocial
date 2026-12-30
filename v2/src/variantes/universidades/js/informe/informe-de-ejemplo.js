$('#demoRep').addEventListener('click', () => {
  const D = [['T01', 'Estudiantado', 2650000], ['T02', 'Estudiantado', 310000], ['T60', 'Estudiantado', 9200], ['T13', 'Estudiantado', 18400000], ['T05', 'Estudiantado', 420000], ['T08', 'Estudiantado', 61000], ['T10', 'Empresas y entidades', 5200], ['T09', 'Estudiantado', 380], ['T18', 'Personal', 152000000], ['T19', 'Personal', 48000], ['T61', 'Personal', 120], ['T20', 'Comunidad científica', 210000], ['T22', 'Empresas y entidades', 9800], ['T26', 'Sociedad y territorio', 54000], ['T04', 'Sociedad y territorio', 640000], ['T35', 'Sociedad y territorio', 31000], ['T58', 'Colectivos vulnerables', 1100], ['T42', 'Proveedores', 46000000], ['T43', 'Administraciones públicas', 61000000], ['T55', 'Medio ambiente', 950], ['T44', 'Sociedad y territorio', null]];
  const rows = D.map(([c, st, q]) => { const v = byCode[c]; return {code: c, st, vr: v.n, out: v.o, unit: v.u, qty: q, pa: v.ce, li: v.li, ce: v.ce, ls: v.ls, src: 'Centroide del Vademécum', tipo: v.t, ods: v.ods, obs: ''}; });
  rows.find(r => r.code === 'T60').pa = 4480; rows.find(r => r.code === 'T60').src = 'Extremo inferior por prudencia';
  const ev = S.prop.filter(p => p.ev && p.ev.length).map(p => ({code: p.code, st: p.st, ev: p.ev}));
  const rep = computeRep(rows, {nombre: 'Universidad de ejemplo', periodo: 'curso 2024-2025', ambito: 'España', autor: 'Equipo de contabilidad social', ingresos: 230000000, fecha: ''}, {items: ev, resto: S.extra.length ? S.extra.map(r => ({n: r.aspecto, g: r.grupo, tr: r.tratamiento})) : S.resto.map(r => ({n: r.n, g: '', tr: r.tr}))}, true);
  S.edits = {}; showRep(rep); status($('#st6'), 'Informe de ejemplo con cifras ficticias. Completa las pantallas 1 y 2 para obtener el tuyo.', 'warn');
});

