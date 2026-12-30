function mkCalc() {
  const M = S.mk, g = k => M.pl[k] || 0, x = M.extra || {}, irpf = x.irpf || 0, sst = x.sst || 0, iva = x.iva || 0;
  const ayEnt = Math.min(g('ayEnt'), g('ayudas') || g('ayEnt')), ayEst = Math.max(0, g('ayudas') - ayEnt);
  const AP = 'Administraciones públicas', src = 'Cuenta de pérdidas y ganancias', od = c => (byCode[c] && byCode[c].ods) || [8];
  const D = [
    ['VM-D1', 'Personal', 'Retribución neta al personal', irpf || sst ? 'Sueldos y salarios, menos IRPF y Seguridad Social a cargo del trabajador' : 'Sueldos, salarios y asimilados', g('sueldos') - irpf - sst, [8, 10]],
    ['VM-D2', AP, 'Cotizaciones a la Seguridad Social', sst ? 'Cargas sociales de la entidad y cuota del trabajador' : 'Cargas sociales a cargo de la entidad', g('cargas') + sst, [17]],
    ['VM-D3', AP, 'IRPF retenido al personal', 'Retenciones ingresadas en Hacienda', irpf, [17]],
    ['VM-D4', AP, 'Tributos', 'Tributos del ejercicio', g('tributos'), [17]],
    ['VM-D5', AP, 'Impuesto sobre beneficios', 'Impuesto devengado en el ejercicio', g('impBen'), [17]],
    ['VM-D6', AP, 'IVA neto ingresado', 'IVA repercutido menos soportado', iva, [17]],
    ['VM-D9', 'Estudiantado', 'Becas y ayudas concedidas', 'Becas, ayudas y transferencias concedidas' + (ayEnt ? ', sin las destinadas a otras entidades' : ''), ayEst, [4, 10]],
    ['VM-D10', 'Empresas y entidades', 'Transferencias concedidas a otras entidades', 'Transferencias a centros asociados, fundaciones y otras entidades', ayEnt, [17]],
    ['VM-D7', 'Entidades financiadoras', 'Retribución de la financiación ajena', 'Gastos financieros', g('gasFin'), [8]],
    ['VM-D8', 'La organización', 'Valor retenido en la organización', 'Resultado del ejercicio más amortizaciones', (M.pl.resultado || 0) + g('amort'), [8]]
  ].filter(d => Math.abs(d[4]) > 0.004);
  const baseAuto = g('aprov') + Math.max(0, g('otrosGas') - g('tributos'));
  const base = (M.base != null ? M.base : baseAuto) + (M.inv || 0);
  const mix = mefvMix(M.sect), I = [], sumPct = mix.sw;
  const secTxt = mix.ok.map(x => x.s + (mix.ok.length > 1 ? ' ' + nfq.format(x.w) + ' %' : '')).join(', ');
  if (base > 0 && mix.ok.length) MEFVC.forEach(([, n, st], k) => { const c = mix.co[k]; if (Math.abs(c) > 1e-9) I.push({i: k, n, st, pct: c * 100, v: base * c}); });
  const rows = D.map(d => ({code: d[0], st: d[1], vr: d[2], out: d[3], unit: '€', qty: d[4], pa: 1, li: 1, ce: 1, ls: 1, src, tipo: 'VSM', ods: d[5], obs: ''}))
    .concat(I.map((r, k) => ({code: 'VM-P' + (k + 1), st: r.st, vr: 'Valor movilizado a través de proveedores: ' + r.n, out: 'Compras' + (M.inv ? ' e inversiones' : '') + ' a proveedores', unit: '€ de compras', qty: base, pa: r.pct / 100, li: r.pct / 100, ce: r.pct / 100, ls: r.pct / 100, src: 'Matriz MEFV-P España 1.0 (' + secTxt + '): ' + nfq.format(r.pct) + ' %', tipo: 'VSM', ods: r.st === 'Administraciones públicas' ? [17] : [8, 12], obs: ''})));
  const directo = D.reduce((a, d) => a + d[4], 0), indirecto = I.reduce((a, r) => a + r.v, 0);
  return {D, I, rows, directo, indirecto, total: directo + indirecto, base, baseAuto, sumPct, mix, secTxt, ayEst,
    ingresos: g('incn') + g('actProp') + g('otrosIng') + g('transf') + g('subvCap') + g('ingFin'), subv: g('subvExp') + g('transf') + g('subvCap'), neto: g('sueldos') - irpf - sst};
}
