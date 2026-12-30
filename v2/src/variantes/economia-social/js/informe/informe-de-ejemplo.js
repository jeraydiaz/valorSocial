$('#demoRep').addEventListener('click', () => {
  const D = [['VI01', 'Personas en inserción y con discapacidad', 18], ['VI02', 'Personas en inserción y con discapacidad', 3400], ['VI03', 'Personas en inserción y con discapacidad', 64], ['VI04', 'Personas en inserción y con discapacidad', 5100], ['VI07', 'Personas en inserción y con discapacidad', 12600], ['VI08', 'Plantilla', 2300], ['VI10', 'Personas usuarias', 21500], ['VI11', 'Personas usuarias', 4800], ['VI19', 'Familias', 610], ['VI21', 'Clientes', 38000], ['VI23', 'Clientes', 96000], ['VI29', 'Medio ambiente', 1250], ['VI31', 'Medio ambiente', 430], ['VI33', 'Medio ambiente', 85], ['VI36', 'Personas usuarias', 6200], ['VI55', 'Personas usuarias', 48000], ['VI50', 'Plantilla', 14000], ['VI46', 'Administraciones públicas', null]];
  const rows = D.map(([c, st, q]) => { const v = byCode[c]; return {code: c, st, vr: v.n, out: v.o, unit: v.u, qty: q, pa: v.ce, li: v.li, ce: v.ce, ls: v.ls, src: 'Centroide del Vademécum', tipo: v.t, ods: v.ods, obs: ''}; });
  const lim = rows.find(r => r.code === 'VI21'); lim.pa = 22; lim.src = 'Referencia de limpieza (ficha VI21)';
  const men = rows.find(r => r.code === 'VI50'); men.pa = 9.70; men.src = 'Menú de 14,70 € menos 5 € pagados por la persona';
  const ev = S.prop.filter(p => p.ev && p.ev.length).map(p => ({code: p.code, st: p.st, ev: p.ev}));
  const rep = computeRep(rows, {nombre: 'Fundación de ejemplo', periodo: 'ejercicio 2025', ambito: 'España', autor: 'Equipo de contabilidad social', ingresos: 6800000, fecha: ''}, {items: ev, resto: S.extra.length ? S.extra.map(r => ({n: r.aspecto, g: r.grupo, tr: r.tratamiento})) : S.resto.map(r => ({n: r.n, g: '', tr: r.tr}))}, true);
  S.edits = {}; showRep(rep); status($('#st6'), 'Informe de ejemplo con cifras ficticias. Completa las pantallas 1 y 2 para obtener el tuyo.', 'warn');
});

