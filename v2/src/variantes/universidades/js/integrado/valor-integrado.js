/* ================= Pantalla 3: valor integrado ================= */
function setNm(d) { S.nmData = d; store.set('nm', d); ['nombre', 'periodo', 'ambito', 'autor'].forEach(k => { if (!S.org[k] && d.org && d.org[k]) S.org[k] = d.org[k]; }); if (S.org.ingresos == null && d.org && d.org.ingresos != null) S.org.ingresos = d.org.ingresos; save(); syncOrg(); }
function nmCalc() {
  const d = S.nmData; if (!d) return null; let vsnm = 0, vsmTpl = 0, n = 0, nDup = 0;
  d.rows.forEach(r => { if (r.qty != null && r.pa != null) { n++; if (r.tipo === 'VSM') { vsmTpl += r.qty * r.pa; nDup++; } else vsnm += r.qty * r.pa; } });
  return n ? {vsnm, vsmTpl, n, nDup} : null;
}
/* T13 (becas) repite las becas y ayudas al estudiantado de la cuenta: con el Valor de Mercado incluido, no se suma otra vez */
const isDup = (r, mk) => r.tipo === 'VSM' || (r.code === 'T13' && mk.ayEst > 0);
function renderInt() {
  const mk = mkCalc(), nm = nmCalc(), hasM = mk.rows.length > 0, hasN = !!nm, cm = $('#incM'), cn = $('#incN');
  cm.disabled = !hasM; cn.disabled = !hasN; cm.checked = hasM && S.inc.m !== false; cn.checked = hasN && S.inc.n !== false;
  const M = cm.checked, N = cn.checked;
  const beca = hasN && M && mk.ayEst > 0 ? S.nmData.rows.reduce((a, r) => a + (r.code === 'T13' && r.tipo !== 'VSM' && r.qty != null && r.pa != null ? r.qty * r.pa : 0), 0) : 0;
  $('#incMd').innerHTML = hasM ? `Calculado: <b>${eur(mk.total)}</b>. ${eur(mk.directo)} distribuidos directamente y ${eur(mk.indirecto)} a través de proveedores.` : 'Sin calcular todavía. Introduce la cuenta de pérdidas y ganancias en la pantalla 1.';
  $('#incNd').innerHTML = hasN ? `Calculado: <b>${eur(nm.vsnm)}</b> a partir de la ${S.nmData.fromMem ? 'memoria validada' : 'plantilla rellena'}.` + (nm.nDup ? (M ? ` Se dejan fuera ${nm.nDup} filas de tipo VSM (${eur(nm.vsmTpl)}): ese valor ya está en el Valor de Mercado.` : ` Además, ${eur(nm.vsmTpl)} en filas de tipo VSM.`) : '') + (beca ? ` También se dejan fuera las becas de T13 (${eur(beca)}): la cuenta ya recoge las becas y ayudas concedidas.` : '') : 'Sin calcular todavía. Complétalo en la pantalla 2 con entrevistas o memorias.';
  const vm = M ? mk.total : N ? nm.vsmTpl : 0, vn = N ? nm.vsnm - beca : 0;
  $('#intSum').innerHTML = [[M || (N && nm.vsmTpl) ? compactEur(vm) : '—', 'Valor Social de Mercado'], [N ? compactEur(vn) : '—', 'Valor Social de No Mercado'], [M || N ? compactEur(vm + vn) : '—', M && N ? 'Valor Social Integrado' : 'Valor del informe']].map(([v, l]) => `<div class="card sum"><div class="v">${v}</div><div class="l">${l}</div></div>`).join('');
  const b = $('#genRep'); b.disabled = !(M || N);
  b.textContent = M && N ? 'Generar el informe integrado' : M ? 'Generar el informe solo con el Valor de Mercado' : N ? 'Generar el informe solo con el Valor de No Mercado' : 'Generar el informe';
}
['M', 'N'].forEach(k => $('#inc' + k).addEventListener('change', e => { S.inc[k.toLowerCase()] = e.target.checked; save(); renderInt(); }));
function genReport() {
  const st = $('#st6'), M = $('#incM').checked, N = $('#incN').checked, mk = mkCalc(), d = S.nmData;
  if (!M && !N) { status(st, 'Marca al menos uno de los dos valores.', 'err'); return; }
  const rows = [], dup = [];
  if (M) mk.rows.forEach(r => rows.push({...r, ods: [...r.ods]}));
  if (N) d.rows.forEach(r => { const c = {code: r.code, st: r.st, vr: r.vr, out: r.out, unit: r.unit, qty: r.qty, pa: r.pa, li: r.li, ce: r.ce, ls: r.ls, src: r.src, tipo: r.tipo, ods: [...(r.ods || [])], obs: r.obs || ''}; if (M && isDup(c, mk)) { if (c.qty != null && c.pa != null) dup.push(c); } else rows.push(c); });
  const o = (N && d.org) || {}, ing = M && mk.ingresos > 0 ? mk.ingresos : S.org.ingresos != null ? S.org.ingresos : o.ingresos != null ? o.ingresos : mk.ingresos > 0 ? mk.ingresos : null;
  const rep = computeRep(rows, {nombre: S.org.nombre || o.nombre || '', periodo: S.org.periodo || o.periodo || '', ambito: S.org.ambito || o.ambito || '', autor: S.org.autor || o.autor || '', ingresos: ing, fecha: ''}, N ? d.meta : null, false);
  rep.scope = M && N ? 'both' : M ? 'vm' : 'nm'; rep.fromMem = N && !!d.fromMem; rep.sinDato = N ? (d.sinDato || []) : []; rep.dup = dup;
  rep.mk = M ? {directo: mk.directo, indirecto: mk.indirecto, base: mk.base, subv: mk.subv, n: mk.rows.length, sumPct: mk.sumPct, sect: mk.secTxt} : null;
  status(st, '');
  if (Object.keys(S.edits).length) { pendingRep = rep; askKeepEdits(st); return; }
  showRep(rep);
}
$('#genRep').addEventListener('click', genReport);
$('#toInt').addEventListener('click', () => go(4));
function notaDef(R) {
  const base = 'El Valor Social de Mercado se ha calculado a partir de la cuenta de pérdidas y ganancias';
  if (R.scope === 'both' || R.scope === 'vm') return '<b>Nota:</b> ' + base + (R.mk.indirecto > 0 ? ' y de los ratios de reparto a proveedores de la matriz sectorial MEFV-P España 1.0.' : '; no incluye el valor movilizado a través de proveedores.') + (R.scope === 'vm' ? ' Este informe no incluye el Valor Social de No Mercado.' : '');
  if (R.scope === 'nm' && !(R.vsm > 0)) return '<b>Nota:</b> Este informe recoge solo el Valor Social de No Mercado.';
  return '<b>Nota:</b> El Valor Social de Mercado está calculado de manera incompleta.';
}

