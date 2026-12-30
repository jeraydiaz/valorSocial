/* Redacción con Claude */
$('#aiText').addEventListener('click', async () => {
  if (!SAMPLE || !S.rep) return;
  const R = S.rep, st = $('#st5'), b = $('#aiText');
  const facts = {organizacion: R.org.nombre, periodo: R.org.periodo, VSI: Math.round(R.vsi), VSM: Math.round(R.vsm), VSNM: Math.round(R.vsnm), ratio_VSI_ingresos: R.ratio, intervalo: [Math.round(R.vLI), Math.round(R.vLS)],
    por_grupo: Object.fromEntries(Object.entries(R.byStake).map(([k, v]) => [k, Math.round(v)])), variables: Object.values(R.byVar).map(v => ({codigo: v.code, variable: v.vr, valor: Math.round(v.tot)})),
    pendientes: R.pending.map(r => r.code + ' ' + r.out), proxies_fuera_de_intervalo: R.flags.map(r => r.code), intangibles: ((R.meta && R.meta.resto) || []).map(r => r.n), demo: R.demo};
  b.disabled = true; status(st, 'Claude está redactando…');
  try {
    const out = await SAMPLE.json(`Redacta en español, con tono institucional y sobrio, los textos de un informe de Valor Social Integrado (metodología VSI, modelo poliédrico). Usa solo las cifras de estos datos, con formato español (puntos de miles, «€»). No inventes datos.\n\nDATOS\n${JSON.stringify(facts)}\n\nResponde solo con JSON: {"resumen":["párrafo 1","párrafo 2","párrafo 3"],"conclusiones":["…" (4 o 5)],"recomendaciones":["…" (4 o 5, accionables)]}`, {modelTier: 'default'});
    const ps = a => (Array.isArray(a) ? a : []).map(x => String(x)).filter(Boolean);
    if (ps(out.resumen).length) S.edits.res = ps(out.resumen).map(p => `<p>${esc(p)}</p>`).join('');
    if (ps(out.conclusiones).length) S.edits.concl = '<ul>' + ps(out.conclusiones).map(p => `<li>${esc(p)}</li>`).join('') + '</ul>';
    if (ps(out.recomendaciones).length) S.edits.recom = '<ul>' + ps(out.recomendaciones).map(p => `<li>${esc(p)}</li>`).join('') + '</ul>';
    save(); renderReport(); status(st, 'Textos redactados. Revísalos con «Editar textos».', 'ok');
  } catch (e) { status(st, e && e.code === 'not_granted' ? 'No se concedió el permiso para usar Claude.' : 'No se pudieron redactar los textos (' + (e && (e.code || e.message) || 'error') + ').', 'err'); }
  finally { b.disabled = false; }
});

