/* ================= Arranque ================= */
/* ================= Empezar de nuevo ================= */
$('#resetAll').addEventListener('click', () => { $('#resetAll').hidden = true; $('#resetAsk').hidden = false; $('#resetNo').focus(); });
$('#resetNo').addEventListener('click', () => { $('#resetAsk').hidden = true; $('#resetAll').hidden = false; });
$('#resetYes').addEventListener('click', () => {
  try { Object.keys(localStorage).filter(k => k.startsWith('{{prefijo_almacen}}.')).forEach(k => localStorage.removeItem(k)); } catch {}
  Object.assign(S, {mk: mkDefault(), nmData: null, inc: {m: true, n: true}, nmStep: 1, docs: [], demo: false, prop: [], resto: [], extra: [], analyzed: '', org: {nombre: '', periodo: '', ambito: '', autor: ''}, mode: 'ent', propMode: 'ent', rep: null, edits: {}, logos: [], filter: 'Todos', docsWarned: false});
  ['#oName', '#oPer', '#oAmb', '#oAut', '#mName', '#mPer', '#mAmb', '#mAut', '#iName', '#iPer', '#iAmb', '#iAut', '#mIng', '#pName', '#pText', '#plText'].forEach(id => { $(id).value = ''; });
  $('#editTog').checked = false; $('#report').innerHTML = ''; $('#repArea').hidden = true; $('#uplBox').hidden = false;
  ['#st1', '#st2', '#st3', '#st4', '#st5', '#st6', '#stM'].forEach(id => status($(id), ''));
  $('#resetAsk').hidden = true; $('#resetAll').hidden = false;
  $('#toInt').hidden = true;
  save(); store.set('logos', []); store.set('nm', null); renderDocs(); go(0);
  status($('#stM'), 'Todo borrado. Empieza por la cuenta de pérdidas y ganancias o pasa al Valor de No Mercado.', 'ok');
});

renderDocs();
go(S.step === 4 ? 4 : S.step);

