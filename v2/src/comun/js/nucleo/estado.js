/* ================= Estado ================= */
const S = {
  step: store.get('step', 0),
  docs: store.get('docs', null),
  demo: store.get('demo', false),
  prop: store.get('prop', []),
  resto: store.get('resto', []),
  extra: store.get('extra', []),
  analyzed: store.get('analyzed', ''),
  org: store.get('org', {nombre: '', periodo: '', ambito: '', autor: ''}),
  mode: store.get('mode', 'ent'), propMode: store.get('propMode', 'ent'),
  mk: (m => { if (!m) return mkDefault(); if (!Array.isArray(m.sect)) m.sect = []; delete m.ratios; return m; })(store.get('mk', null)), nmData: store.get('nm', null), inc: store.get('inc', {m: true, n: true}), nmStep: store.get('nmStep', 1),
  rep: null, edits: store.get('edits', {}), logos: store.get('logos', []), filter: 'Todos', docsWarned: false
};
const save = debounce(() => {
  if (!store.set('docs', S.docs) && !S.docsWarned) { S.docsWarned = true; status($('#st1'), 'Los documentos son demasiado grandes para guardarlos en el navegador: si recargas la página tendrás que volver a subirlos. La propuesta sí se conserva.', 'warn'); }
  store.set('demo', S.demo); store.set('prop', S.prop); store.set('resto', S.resto);
  store.set('extra', S.extra); store.set('analyzed', S.analyzed); store.set('org', S.org); store.set('step', S.step); store.set('edits', S.edits); store.set('mode', S.mode); store.set('propMode', S.propMode);
  store.set('mk', S.mk); store.set('inc', S.inc); store.set('nmStep', S.nmStep);
}, 300);

