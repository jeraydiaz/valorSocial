/* ================= Navegación ================= */
function go(n) {
  if (![0, 1, 2, 3, 4].includes(n)) n = 0;
  S.step = n; if (n >= 1 && n <= 3) S.nmStep = n; save();
  const scr = n === 0 ? 'm' : n === 4 ? 'i' : 'n';
  const mk = mkCalc(), nm = nmCalc(false), mf = memFlow();
  $$('.scr').forEach(b => {
    const k = b.dataset.scr;
    b.setAttribute('aria-current', k === scr ? 'step' : 'false');
    b.classList.toggle('done', (k === 'm' && mk.rows.length > 0) || (k === 'n' && !!nm) || (k === 'i' && !!S.rep));
  });
  $('#scrMd').textContent = mk.rows.length ? 'Calculado: ' + compactEur(mk.total) : 'Cuenta de pérdidas y ganancias';
  $('#scrNd').textContent = nm ? 'Calculado: ' + compactEur(nm.vsnm + nm.vsmTpl) : 'Entrevistas o memorias';
  $('#scrId').textContent = S.rep ? 'Informe generado' : 'Unificar y generar el informe';
  $('#subSteps').hidden = scr !== 'n';
  $('.d', $('.step[data-step="3"]')).textContent = mf ? 'Opcional con memorias' : 'Descargar, rellenar y subir';
  $$('.step').forEach(b => {
    const k = +b.dataset.step;
    b.setAttribute('aria-current', k === n ? 'step' : 'false');
    b.classList.toggle('done', (k === 1 && !!S.analyzed) || (k === 2 && S.prop.some(p => p.inc)) || (k === 3 && !!S.nmData && !S.nmData.fromMem));
  });
  [0, 1, 2, 3, 4].forEach(k => { $('#p' + k).hidden = k !== n; });
  if (n === 0) renderMk();
  if (n === 2) renderProp();
  if (n === 3) renderStep3();
  if (n === 4) renderInt();
  window.scrollTo(0, 0);
}
$$('.step').forEach(b => b.addEventListener('click', () => go(+b.dataset.step)));
$$('.scr').forEach(b => b.addEventListener('click', () => go(b.dataset.scr === 'm' ? 0 : b.dataset.scr === 'i' ? 4 : (S.nmStep || 1))));

