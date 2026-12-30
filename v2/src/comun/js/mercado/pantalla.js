function renderMkSum() {
  const c = mkCalc(), M = S.mk;
  const line = (l, v, s) => `<tr><td>${esc(l)}${s ? `<small>${esc(s)}</small>` : ''}</td><td class="n">${eur(v)}</td></tr>`;
  $('#mkSum').innerHTML = !c.rows.length ? '<p class="muted" style="margin:0">Introduce la cuenta de pérdidas y ganancias para ver el cálculo.</p>'
    : `<table class="mkt"><tbody><tr class="g"><td>Valor distribuido directamente</td><td class="n">${eur(c.directo)}</td></tr>${c.D.map(d => line(d[2], d[4], d[1])).join('')}`
    + `<tr class="g"><td>Valor movilizado a través de proveedores</td><td class="n">${eur(c.indirecto)}</td></tr>${c.I.length ? c.I.map(r => line(r.n, r.v, r.st + ' · ' + nfq.format(Math.round(r.pct * 100) / 100) + ' % de ' + eur(c.base))).join('') : '<tr><td colspan="2" class="muted">Sin sector de proveedores todavía.</td></tr>'}`
    + `<tr class="tot"><td>Valor Social de Mercado</td><td class="n">${eur(c.total)}</td></tr></tbody></table>`
    + `<p class="small muted" style="margin:10px 0 0">Ingresos totales: ${c.ingresos > 0 ? eur(c.ingresos) + '. Por cada euro de ingresos, ' + nf2.format(c.total / c.ingresos) + ' € de Valor de Mercado.' : 'sin datos.'}${c.subv > 0 ? ' {{etiqueta_subvenciones}} recibidas: ' + eur(c.subv) + ' (se informan, no se descuentan).' : ''}</p>`
    + (c.neto < 0 ? '<p class="small" style="margin:6px 0 0;color:var(--bad)">El IRPF y la Seguridad Social del trabajador superan los sueldos y salarios: revisa los datos complementarios.</p>' : '');
  $('#mkBase').placeholder = c.baseAuto > 0 ? nfq.format(c.baseAuto) + ' (calculada)' : 'Aprovisionamientos + otros gastos';
  $('#mkBaseAuto').textContent = 'Si dejas la base vacía se usa: aprovisionamientos + otros gastos de explotación − tributos = ' + eur(c.baseAuto) + '. Base aplicada' + (M.inv ? ', con inversiones' : '') + ': ' + eur(c.base) + '.';
  renderRatios(c);
  const t = $('#secTot'), off = c.mix.ok.length && Math.abs(c.sumPct - 100) > 0.01;
  t.textContent = !c.mix.ok.length ? 'Elige al menos un sector para calcular el valor movilizado a través de proveedores.' : 'Suma de los pesos: ' + nfq.format(c.sumPct) + ' % de las compras' + (off ? (c.sumPct > 100 ? '. Supera el 100 %: revísalos.' : '. El resto de las compras no se reparte: completa hasta el 100 % (puedes usar «Residual general»).') : '.');
  t.style.color = off ? 'var(--bad)' : 'var(--muted)';
  $('#scrMd').textContent = c.rows.length ? 'Calculado: ' + compactEur(c.total) : 'Cuenta de pérdidas y ganancias';
  $('.scr[data-scr="m"]').classList.toggle('done', c.rows.length > 0);
}
const mkLive = () => { save(); renderMkSum(); };
/* Tabla de conceptos (solo lectura): se rellena con la mezcla de sectores */
function renderRatios(c) {
  c = c || mkCalc(); const x = c.mix, has = x.ok.length > 0, P = v => has ? nfq.format(Math.round(v * 10000) / 100) + ' %' : '—', E = v => has && c.base > 0 ? eur(c.base * v) : '—';
  $('#rtBody').innerHTML = MEFVC.map(([, n, st], k) => `<tr><td>${esc(n)}</td><td class="n mono">${P(x.co[k])}</td><td>${esc(st)}</td><td class="n mono">${E(x.co[k])}</td></tr>`).join('')
    + [['Suma sin IVA', x.sinIva], ['AAPP incl. IVA', x.aapp], ['VA + IVA (valor movilizado)', x.vaIva]].map(([n, v], k) => `<tr style="${k === 0 ? 'border-top:2px solid var(--line);' : ''}font-weight:${k === 2 ? 700 : 500}"><td>${esc(n)}</td><td class="n mono">${P(v)}</td><td class="muted small">${k === 2 ? 'Total de los conceptos' : 'Total de control'}</td><td class="n mono">${E(v)}</td></tr>`).join('');
}
function renderSect() {
  const L = S.mk.sect, opts = cur => '<option value="">Elige un sector…</option>' + MEFV.map(r => `<option value="${esc(r[0])}" ${r[0] === cur ? 'selected' : ''}>${esc(r[0])} · ${esc(r[1])}</option>`).join('');
  if (!L.length) L.push({s: '', w: 100});
  $('#secBody').innerHTML = L.map((x, i) => `<tr><td><select class="inp" data-ss="${i}" aria-label="Sector de los proveedores">${opts(x.s)}</select></td><td style="width:130px"><input class="inp num" inputmode="decimal" data-sw="${i}" value="${numIn(x.w)}" placeholder="%" aria-label="Peso del sector en las compras"></td><td style="width:44px">${L.length > 1 ? `<button class="btn sm ghost" data-sd="${i}" aria-label="Quitar este sector">×</button>` : ''}</td></tr>`).join('');
  $$('[data-ss]').forEach(e => e.addEventListener('change', () => { L[+e.dataset.ss].s = e.value; mkLive(); }));
  $$('[data-sw]').forEach(e => e.addEventListener('input', () => { const n = toNum(e.value.replace('%', '')); L[+e.dataset.sw].w = n != null && n >= 0 ? n : null; mkLive(); }));
  $$('[data-sd]').forEach(b => b.addEventListener('click', () => { L.splice(+b.dataset.sd, 1); save(); renderSect(); renderMkSum(); }));
}
function renderMk() {
  const M = S.mk;
  $('#plForm').innerHTML = PL.map(f => f[0] === 'h' ? `<div class="plh">${f[1]}</div>` : `<label class="plr${f[3] ? ' sub' : ''}"><span>${esc(f[1])}</span><input class="inp" inputmode="decimal" data-pl="${f[0]}" value="${numIn(M.pl[f[0]])}" placeholder="0"></label>`).join('');
  $('#mxForm').innerHTML = MX.map(f => `<label class="plr"><span>${esc(f[1])}</span><input class="inp" inputmode="decimal" data-mx="${f[0]}" value="${numIn(M.extra[f[0]])}" placeholder="Opcional"></label>`).join('');
  $$('[data-pl]').forEach(x => x.addEventListener('input', () => { const k = x.dataset.pl, n = sNum(x.value); if (n == null) delete M.pl[k]; else M.pl[k] = k === 'resultado' ? n : Math.abs(n); mkLive(); }));
  $$('[data-mx]').forEach(x => x.addEventListener('input', () => { const n = sNum(x.value); if (n == null) delete M.extra[x.dataset.mx]; else M.extra[x.dataset.mx] = Math.abs(n); mkLive(); }));
  $('#mkBase').value = numIn(M.base); $('#mkInv').value = numIn(M.inv);
  renderSect(); renderMkSum();
}
$('#mkBase').addEventListener('input', e => { const n = sNum(e.target.value); S.mk.base = n != null ? Math.abs(n) : null; mkLive(); });
$('#mkInv').addEventListener('input', e => { const n = sNum(e.target.value); S.mk.inv = n != null ? Math.abs(n) : null; mkLive(); });
$('#secAdd').addEventListener('click', () => { const L = S.mk.sect, used = L.reduce((a, x) => a + (x.w > 0 ? x.w : 0), 0); L.push({s: '', w: Math.max(0, Math.round((100 - used) * 100) / 100) || null}); save(); renderSect(); renderMkSum(); const all = $$('[data-ss]'); if (all.length) all[all.length - 1].focus(); });
$('#plClear').addEventListener('click', () => { S.mk.pl = {}; save(); renderMk(); status($('#stM'), 'Cuenta vaciada. Los sectores de proveedores y los datos complementarios se conservan.', 'ok'); });
['#mkNext', '#mkNext2'].forEach(id => $(id).addEventListener('click', () => { S.inc.m = true; save(); go(S.nmStep || 1); }));
$('#mkSkip').addEventListener('click', () => { S.inc.m = false; S.inc.n = true; save(); go(S.nmStep || 1); });
$('#mkOnly').addEventListener('click', () => { S.inc.m = true; S.inc.n = false; save(); go(4); });

