/* ================= Informe ================= */
function showRep(rep) { S.rep = rep; $('#repArea').hidden = false; renderReport(); go(4); }
const ED = (key, def, tag = 'div', cls = '') => `<${tag} data-ed="${key}"${cls ? ` class="${cls}"` : ''}>${S.edits[key] != null ? S.edits[key] : def}</${tag}>`;
function petalSvg(entries, total) {
  entries = entries.filter(e => e[1] > 0);
  const W = 760, H = 580, cx = W / 2, cy = H / 2, n = entries.length; if (!n) return '';
  const max = Math.max(...entries.map(e => e[1]));
  const L = v => 40 + 120 * Math.sqrt(v / max);
  let out = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Distribución del valor social por grupo de interés" font-family="Public Sans, Segoe UI, sans-serif">`;
  out += `<rect width="${W}" height="${H}" fill="#ffffff"/>`;
  const step = 360 / n;
  entries.forEach(([name, v], i) => {
    const ang = -90 + i * step, len = L(v), w = Math.min(96, Math.max(26, step * 1.15)) * (0.55 + 0.45 * Math.sqrt(v / max));
    const op = (0.35 + 0.6 * (v / max)).toFixed(2);
    out += `<ellipse cx="${cx}" cy="${cy - 30 - len / 2}" rx="${(w / 2).toFixed(1)}" ry="${(len / 2 + 30).toFixed(1)}" transform="rotate(${ang + 90} ${cx} ${cy})" fill="${i === 0 ? '#c9a84c' : '#0f2544'}" fill-opacity="${i === 0 ? 0.9 : op}" stroke="#ffffff" stroke-width="2"/>`;
  });
  entries.forEach(([name, v], i) => {
    const ang = (-90 + i * step) * Math.PI / 180, r = L(v) + 78;
    const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r, c = Math.cos(ang), sn = Math.sin(ang);
    const anchor = Math.abs(c) < 0.25 ? 'middle' : c > 0 ? 'start' : 'end';
    const words = name.split(' '), lines = []; let cur = '';
    words.forEach(wd => { if ((cur + ' ' + wd).trim().length > 16 && cur) { lines.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); }); lines.push(cur);
    const blockH = lines.length * 16 + 17;
    const y0 = (sn < -0.6 ? y - blockH + 12 : sn > 0.6 ? y + 4 : y - blockH / 2 + 12);
    out += `<text x="${x.toFixed(1)}" y="${y0.toFixed(1)}" text-anchor="${anchor}" font-size="14" font-weight="600" fill="#13233b">${lines.map((l, k) => `<tspan x="${x.toFixed(1)}" dy="${k ? 16 : 0}">${esc(l)}</tspan>`).join('')}<tspan x="${x.toFixed(1)}" dy="17" font-size="13" font-weight="500" fill="#2d6ca2" font-family="IBM Plex Mono, monospace">${pct(v / total)}</tspan></text>`;
  });
  out += `<circle cx="${cx}" cy="${cy}" r="58" fill="#ffffff" stroke="#c9a84c" stroke-width="2"/><text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="13" font-weight="700" fill="#c9a84c" letter-spacing="2">VSI</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="16" font-weight="600" fill="#0f2544" font-family="IBM Plex Mono, monospace">${esc(compactEur(total))}</text></svg>`;
  return out;
}
function barSvg(entries, total) {
  const W = 760, rowH = 34, top = 8, H = top + entries.length * rowH + 8, lab = 220, max = Math.max(...entries.map(e => e[1]), 1);
  let out = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="Public Sans, Segoe UI, sans-serif"><rect width="${W}" height="${H}" fill="#ffffff"/>`;
  entries.forEach(([n, v], i) => {
    const y = top + i * rowH, w = (W - lab - 200) * v / max;
    out += `<text x="${lab - 10}" y="${y + 21}" text-anchor="end" font-size="14" fill="#13233b">${esc(n)}</text><rect x="${lab}" y="${y + 7}" width="${Math.max(2, w).toFixed(1)}" height="20" fill="${i === 0 ? '#c9a84c' : '#0f2544'}"/><text x="${lab + Math.max(2, w) + 8}" y="${y + 22}" font-size="13" fill="#13233b" font-family="IBM Plex Mono, monospace">${esc(eur(v))} · ${pct(v / total)}</text>`;
  });
  return out + '</svg>';
}
function defaults(R) {
  const o = R.org, st = Object.entries(R.byStake).sort((a, b) => b[1] - a[1]);
  const vars = Object.values(R.byVar).sort((a, b) => b.tot - a.tot);
  const top3 = vars.slice(0, 3).map(v => `${v.vr} (${eur(v.tot)})`).join('; ');
  const name = o.nombre || 'La organización';
  const mkTxt = R.mk ? `El Valor Social de Mercado procede de la cuenta de pérdidas y ganancias: ${eur(R.mk.directo)} de valor distribuido directamente y ${eur(R.mk.indirecto)} movilizado a través de los proveedores.` : '';
  const basis = R.scope === 'vm' ? mkTxt : `El cálculo del Valor de No Mercado se apoya en ${R.nVars - (R.mk ? R.mk.n : 0)} variables de valor identificadas ${R.fromMem ? 'en la memoria de la organización' : 'en el diálogo con los grupos de interés'} y monetizadas con las proxies del Vademécum de variables. ${mkTxt}`;
  const res = R.valued.length ? `<p>Durante ${esc(o.periodo || 'el periodo analizado')}, ${esc(name)} generó un Valor Social Integrado (VSI) estimado de <b>${eur(R.vsi)}</b>. De esta cifra, ${eur(R.vsm)} (${pct(R.vsm / R.vsi || 0)}) corresponden al Valor Social de Mercado, captado por la contabilidad a través de salarios, compras e impuestos, y ${eur(R.vsnm)} (${pct(R.vsnm / R.vsi || 0)}) al Valor Social de No Mercado, generado para sus grupos de interés fuera de las transacciones de mercado.</p>`
    + `<p>${basis} ${st[0] ? `El grupo que recibe más valor es <b>${esc(st[0][0])}</b> (${pct(st[0][1] / R.vsi)}).` : ''} Las variables de mayor peso son: ${esc(top3)}.</p>`
    + (R.ratio != null ? `<p>Por cada euro de ingresos, la organización devuelve a la sociedad <b>${nf2.format(R.ratio)} €</b> de valor social (ratio VSI/Ingresos).</p>` : `<p>El ratio VSI/Ingresos no se calcula porque no se han facilitado los ingresos totales del periodo.</p>`)
    + `<p>Aplicando los extremos inferior y superior de cada proxy, el VSI se sitúa en un intervalo de ${eur(R.vLI)} a ${eur(R.vLS)}.</p>`
    : '<p>Todavía no hay cantidades. Complétalas para calcular el valor social.</p>';
  const concl = [
    R.valued.length ? `El VSI estimado asciende a ${eur(R.vsi)}${R.ratio != null ? `, ${nf2.format(R.ratio)} veces los ingresos del periodo` : ''}.` : 'La cuenta de valor social queda preparada a falta de cantidades.',
    st[0] ? `El valor se concentra en ${esc(st[0][0])}${st[1] ? ` y ${esc(st[1][0])}` : ''}, que suman ${pct(((st[0] ? st[0][1] : 0) + (st[1] ? st[1][1] : 0)) / (R.vsi || 1))} del total.` : '',
    R.vsnm > 0 ? `El Valor Social de No Mercado representa ${pct(R.vsnm / R.vsi)} del VSI: es el valor que la contabilidad financiera no refleja.` : '',
    R.pending.length ? `Quedan ${R.pending.length} outputs sin cuantificar, por lo que la cifra es una estimación conservadora.` : 'Todas las variables propuestas se han cuantificado.'
  ].filter(Boolean);
  const recom = [
    'Sistematizar la recogida anual de los outputs de cada variable para comparar la evolución del VSI entre ejercicios.',
    R.flags.length ? `Documentar la justificación de las ${R.flags.length} proxies aplicadas fuera del intervalo del Vademécum.` : 'Sustituir progresivamente los centroides por precios contractuales o tarifas locales verificables.',
    R.pending.length ? 'Completar los outputs pendientes, priorizando los de los grupos de interés con menor valor registrado.' : 'Incorporar entrevistas a más grupos de interés para contrastar las variables extraídas de los documentos.',
    'Devolver los resultados a los grupos de interés y revisar con ellos las variables en el siguiente ciclo de contabilidad social.'
  ];
  return {
    title: esc(o.nombre || 'Organización'),
    sub: 'Informe de Valor Social Integrado' + (o.periodo ? ' · ' + esc(o.periodo) : ''),
    res, concl: '<ul>' + concl.map(c => `<li>${c}</li>`).join('') + '</ul>', recom: '<ul>' + recom.map(c => `<li>${c}</li>`).join('') + '</ul>',
    stake: st.length ? `<p>El modelo poliédrico representa el valor que recibe cada grupo de interés como un pétalo cuyo tamaño crece con el valor. ${esc(st[0][0])} concentra ${pct(st[0][1] / R.vsi)} del valor; ${st.length > 1 ? `le sigue ${esc(st[1][0])} con ${pct(st[1][1] / R.vsi)}.` : ''}</p>` : '<p>Sin valor cuantificado todavía.</p>',
    matriz: '<p>La matriz muestra cómo se distribuye cada variable de valor entre los grupos de interés. La intensidad del color es proporcional al valor.</p>',
    ods: '<p>Cada variable se vincula con los Objetivos de Desarrollo Sostenible a los que contribuye. El valor se asigna a su ODS principal para no sumar dos veces el mismo euro; el resto de vínculos se indican como contribución.</p>',
    voz: '<p>Fragmentos de los documentos de la organización que sustentan las variables de valor.</p>',
    metodo: `<p>El informe aplica la metodología del Valor Social Integrado (Retolaza, San-José y Ruiz-Roqueñi) y su modelo poliédrico: identificación de grupos de interés, detección de variables de valor a partir de los documentos de la organización y del diálogo con sus grupos de interés, definición de outputs y monetización con proxies de mercado comparables (Valor = Cantidad × Proxy).</p><p>Las proxies proceden del Vademécum de variables {{metodo_vademecum}}. Se ha seguido el orden de valoración del Vademécum (precio contractual, tarifa de mercado comparable y coste de reposición) y se han evitado los dobles conteos entre recurso, actividad y resultado.</p>` + (R.mk ? '<p>El Valor Social de Mercado se obtiene de la cuenta de pérdidas y ganancias: el valor distribuido directamente al personal (retribuciones), a las administraciones públicas (cotizaciones e impuestos), a los financiadores (gastos financieros), {{metodo_ayudas}} y a la propia organización (resultado y amortizaciones), más el valor movilizado en la cadena de suministro, calculado aplicando a las compras sin IVA los coeficientes de la matriz sectorial MEFV-P España 1.0 según el sector o sectores de los proveedores' + (R.mk.sect ? ' (' + esc(R.mk.sect) + ')' : '') + ', incluido el IVA estimado.</p>' : '')
  };
}
function renderReport() {
  const R = S.rep, o = R.org, d = defaults(R);
  const st = Object.entries(R.byStake).sort((a, b) => b[1] - a[1]);
  const stakes = st.map(s => s[0]);
  const logos = S.logos.map(l => `<span><img src="${l.src}" alt="${esc(l.name)}"></span>`).join('');
  const kpis = [[eur(R.vsi), 'Valor Social Integrado', 'VSM + VSNM'], [eur(R.vsm), 'Valor Social de Mercado', 'Salarios, compras, impuestos'], [eur(R.vsnm), 'Valor Social de No Mercado', 'Valor específico a los grupos de interés'],
    [R.ratio != null ? nf2.format(R.ratio) + ' €' : 'No calculable', 'VSI / Ingresos', R.ratio != null ? 'Valor social por euro de ingresos' : 'Faltan los ingresos totales'], [compactEur(R.vLI) + ' – ' + compactEur(R.vLS), 'Intervalo de valor', 'Con los extremos de las proxies'], [String(R.nVars) + ' · ' + stakes.length, 'Variables · grupos de interés', 'Con valor cuantificado']];
  // tabla de cuenta
  const grp = {}; R.valued.forEach(r => (grp[r.st] = grp[r.st] || []).push(r));
  const cuenta = stakes.map(s => `<tr class="grp"><td colspan="5">${esc(s)}</td><td class="n">${eur(R.byStake[s])}</td><td></td></tr>` + grp[s].sort((a, b) => b.val - a.val).map(r => `<tr><td><span class="mono" style="color:#2d6ca2;font-size:11.5px">${esc(r.code)}</span> ${esc(r.vr)}</td><td>${esc(r.out)}</td><td class="n">${nfq.format(r.qty)}<br><span style="font-size:10.5px;color:#5b6b82">${esc(r.unit)}</span></td><td class="n">${eurU(r.pa)}${r.flag ? ' <span class="r-flag" title="Fuera del intervalo del Vademécum">*</span>' : ''}</td><td style="font-size:11.5px;color:#5b6b82">${esc(r.src)}</td><td class="n">${eur(r.val)}</td><td><span class="tp ${r.tipo}">${r.tipo}</span></td></tr>`).join('')).join('')
    + `<tr class="tot"><td colspan="5">Valor Social Integrado</td><td class="n">${eur(R.vsi)}</td><td></td></tr>`;
  // matriz
  const vars = Object.values(R.byVar).sort((a, b) => b.tot - a.tot);
  const mx = Math.max(1, ...vars.flatMap(v => Object.values(v.st)));
  const heat = v => { if (!v) return '<td class="h" style="color:#b7c1cf">—</td>'; const a = 0.08 + 0.85 * (v / mx); return `<td class="h" style="background:rgba(15,37,68,${a.toFixed(2)});color:${a > 0.45 ? '#fff' : '#13233b'}">${compactEur(v)}</td>`; };
  const matriz = `<table class="r-heat"><thead><tr><th>Variable de valor</th>${stakes.map(s => `<th class="n">${esc(s)}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>${vars.map(v => `<tr><td><span class="mono" style="color:#2d6ca2;font-size:11.5px">${esc(v.code)}</span> ${esc(v.vr)}</td>${stakes.map(s => heat(v.st[s])).join('')}<td class="n"><b>${compactEur(v.tot)}</b></td></tr>`).join('')}<tr class="tot"><td>Total</td>${stakes.map(s => `<td class="n">${compactEur(R.byStake[s])}</td>`).join('')}<td class="n">${compactEur(R.vsi)}</td></tr></tbody></table>`;
  // ODS
  const ods = Object.entries(R.byOds).sort((a, b) => b[1].val - a[1].val || a[0] - b[0]).map(([k, x]) => `<div class="r-odsc"><div class="sq" style="background:${ODS[k][1]}"><div style="text-align:center">${k}<small>ODS</small></div></div><div class="tx"><b>${esc(ODS[k][0])}</b><span class="val">${x.val ? eur(x.val) + ' (ODS principal)' : 'Contribución secundaria'}</span><br>${Array.from(x.codes).map(esc).join(' · ')}</div></div>`).join('');
  // citas
  const items = (R.meta && R.meta.items) || [];
  const valuedCodes = new Set(R.valued.map(r => r.code));
  const quotes = [];
  items.filter(i => valuedCodes.has(i.code) || R.demo).forEach(i => (i.ev || []).forEach(e => { quotes.push({...e, code: i.code}); }));
  const qsel = []; const gcount = {};
  quotes.forEach(q => { if (qsel.length < 8 && (gcount[q.g] || 0) < 3 && !qsel.some(x => x.t === q.t)) { qsel.push(q); gcount[q.g] = (gcount[q.g] || 0) + 1; } });
  const resto = (R.meta && R.meta.resto) || [];
  // limitaciones
  const lim = [];
  if (R.pending.length) lim.push(`<li><b>Outputs pendientes de cuantificar (${R.pending.length}):</b> ${R.pending.map(r => `${esc(r.code)} ${esc(r.out)} (${esc(r.st)})`).join('; ')}.</li>`);
  if (R.flags.length) lim.push(`<li><b>Proxies fuera del intervalo del Vademécum (*):</b> ${R.flags.map(r => `${esc(r.code)} ${eurU(r.pa)} frente a ${eurU(r.li)}–${eurU(r.ls)}${r.src ? ' — ' + esc(r.src) : ''}`).join('; ')}.</li>`);
  if (R.ratio == null) lim.push('<li>No se han facilitado los ingresos totales del periodo, por lo que no se calcula el ratio VSI/Ingresos.</li>');
  if (resto.length) lim.push(`<li><b>Valor intangible no monetizado:</b> ${resto.map(r => esc(r.n)).join('; ')}. Según el Vademécum, estos aspectos no constituyen una transferencia monetizable de forma autónoma.</li>`);
  if (R.sinDato && R.sinDato.length) lim.push(`<li><b>Variables no incluidas por falta de cifra en la memoria (${R.sinDato.length}):</b> ${R.sinDato.map(esc).join('; ')}. La memoria describe estas actividades, pero no las cuantifica en la unidad del output.</li>`);
  if (R.fromMem) lim.push('<li>Las cantidades de los outputs proceden de las cifras publicadas en la memoria de la organización, revisadas por ella al validar la propuesta; no se han contrastado con otros registros.</li>');
  if (R.scope === 'vm') lim.push('<li>Este informe solo incluye el Valor Social de Mercado; el Valor Social de No Mercado no se ha calculado o no se ha incluido.</li>');
  if (R.scope === 'nm') lim.push('<li>Este informe no incluye el Valor Social de Mercado calculado a partir de la cuenta de pérdidas y ganancias.</li>');
  if (R.dup && R.dup.length) lim.push(`<li><b>Filas {{limitacion_filas}} (${R.dup.length}):</b> ${R.dup.map(r => `${esc(r.code)} ${esc(r.out)}`).join('; ')}. Su valor ya está recogido en el Valor de Mercado calculado con la cuenta de pérdidas y ganancias; se excluyen para no contarlo dos veces.</li>`);
  if (R.mk && !(R.mk.indirecto > 0)) lim.push('<li>No se ha indicado el sector de los proveedores: el Valor Social de Mercado no incluye el valor movilizado en la cadena de suministro.</li>');
  if (R.mk && R.mk.indirecto > 0) lim.push('<li>El valor movilizado a través de proveedores usa la matriz MEFV-P España 1.0, un estándar operativo provisional (no estadística nacional representativa; año y muestra no documentados). El IVA estimado es un supuesto del 21 % sobre el valor añadido, no IVA liquidado' + (Math.abs(R.mk.sumPct - 100) > 0.01 ? `; los pesos de los sectores suman ${nfq.format(R.mk.sumPct)} % de las compras` : '') + '.</li>');
  if (R.mk && R.mk.subv > 0) lim.push(`<li>La organización recibió ${eur(R.mk.subv)} en {{limitacion_subvenciones}} y de capital imputadas al ejercicio). Se informan, pero no se descuentan del valor distribuido a las administraciones públicas.</li>`);
  if (R.scope !== 'vm') lim.push('<li>Las proxies son referencias de mercado comparables, no precios exactos: el intervalo de valor muestra la sensibilidad del resultado.</li>');
  const today = new Date().toLocaleDateString('es-ES', {day: 'numeric', month: 'long', year: 'numeric'});
  let n = 0; const H = (t, id) => `<h2 id="${id}"><small>${String(++n).padStart(2, '0')}</small>${t}</h2>`;
  $('#report').innerHTML = `${R.demo ? '<div class="r-demo">Ejemplo · cifras ficticias, no usar como resultado</div>' : ''}
  <header class="r-cover"><div class="r-logos">${logos}</div><div class="r-eyebrow">Contabilidad social · Modelo poliédrico VSI</div>${ED('title', d.title, 'h1')}${ED('sub', d.sub, 'div', 'r-sub')}
    <div class="r-meta"><span>Fecha <b>${esc(today)}</b></span>${o.autor ? `<span>Elaborado por <b>${esc(o.autor)}</b></span>` : ''}${o.ambito ? `<span>Ámbito <b>${esc(o.ambito)}</b></span>` : ''}<span>Proxies <b>Vademécum {{vademecum_portada}}</b></span></div>${ED('nota', notaDef(R), 'div', 'r-note')}</header>
  <section class="r-sec">${H('Resumen ejecutivo', 'r1')}${ED('res', d.res)}<div class="r-kpis">${kpis.map(k => `<div class="r-kpi"><div class="v">${esc(k[0])}</div><div class="l">${esc(k[1])}</div><div class="d">${esc(k[2])}</div></div>`).join('')}</div></section>
  ${st.length ? `<section class="r-sec">${H('Distribución del valor por grupo de interés', 'r2')}${ED('stake', d.stake)}<div style="max-width:680px;margin:0 auto">${petalSvg(st, R.vsi)}</div><div class="r-tablewrap" style="max-width:620px;margin:10px auto 0"><table><thead><tr><th>Grupo de interés</th><th class="n">Valor</th><th class="n">%</th></tr></thead><tbody>${st.map(s => `<tr><td>${esc(s[0])}</td><td class="n">${eur(s[1])}</td><td class="n">${pct(s[1] / R.vsi)}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td class="n">${eur(R.vsi)}</td><td class="n">100 %</td></tr></tbody></table></div></div></section>` : ''}
  ${R.valued.length ? `<section class="r-sec">${H('Cuenta de valor social', 'r3')}<p>Valor = Cantidad del output × Proxy aplicada. Las filas se agrupan por el grupo de interés que recibe el valor.</p><div class="r-tablewrap"><table><thead><tr><th>Variable de valor</th><th>Output</th><th class="n">Cantidad</th><th class="n">Proxy</th><th>Fuente de la proxy</th><th class="n">Valor</th><th>Tipo</th></tr></thead><tbody>${cuenta}</tbody></table></div></section>
  <section class="r-sec">${H('Matriz de valor por grupo de interés', 'r4')}${ED('matriz', d.matriz)}<div class="r-tablewrap">${matriz}</div></section>
  <section class="r-sec">${H('Alineación con los ODS', 'r5')}${ED('ods', d.ods)}<div class="r-ods">${ods}</div></section>` : ''}
  ${qsel.length ? `<section class="r-sec">${H('Evidencias en los documentos', 'r6')}${ED('voz', d.voz)}<div class="r-quotes">${qsel.map((q, i) => ED('q' + i, `<blockquote>«${esc(q.t)}»<cite>${q.g ? esc(q.g) + ' · ' : ''}${esc(q.l || '')} · ${esc(q.code)}</cite></blockquote>`)).join('')}</div></section>` : ''}
  <section class="r-sec">${H('Conclusiones', 'r7')}${ED('concl', d.concl)}</section>
  <section class="r-sec">${H('Recomendaciones', 'r8')}${ED('recom', d.recom)}</section>
  <section class="r-sec">${H('Notas metodológicas y limitaciones', 'r9')}${ED('metodo', d.metodo)}${ED('limit', '<ul>' + lim.join('') + '</ul>')}</section>
  <footer class="r-foot"><span class="fl">${S.logos.slice(0, 3).map(l => `<img src="${l.src}" alt="">`).join('')}<span>${esc(o.nombre || '')}</span></span><span>Informe de Valor Social Integrado · ${esc(today)}</span></footer>`;
  applyEdit(); renderLogos();
}
