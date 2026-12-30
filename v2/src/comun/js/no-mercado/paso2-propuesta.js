/* ================= Paso 2: propuesta ================= */
function fuzzySvg(v) {
  if (v.li == null) return '';
  const W = 74, H = 28, pad = 4;
  if (v.li === v.ls) return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><line x1="${W / 2}" y1="${H - 3}" x2="${W / 2}" y2="4" stroke="var(--gold)" stroke-width="2.5"/><line x1="${pad}" y1="${H - 3}" x2="${W - pad}" y2="${H - 3}" stroke="var(--line)" stroke-width="1"/></svg>`;
  const x = val => pad + (W - 2 * pad) * (val - v.li) / (v.ls - v.li);
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><line x1="${pad}" y1="${H - 3}" x2="${W - pad}" y2="${H - 3}" stroke="var(--line)" stroke-width="1"/><polygon points="${x(v.li)},${H - 3} ${x(v.ce)},4 ${x(v.ls)},${H - 3}" fill="var(--gold-soft)" stroke="var(--gold)" stroke-width="1.5"/><circle cx="${x(v.ce)}" cy="4" r="2.6" fill="var(--gold)"/></svg>`;
}
function vinfo(p) { return byCode[p.code] || {c: p.code, a: 'Variable propia', n: p.name, o: '', u: '', li: null, ce: null, ls: null, pu: '€/unidad', px: 'Sin proxy en el Vademécum: la organización debe proponer y justificar una proxy comparable.', cau: 'Variable fuera del Vademécum: documentar la transacción de mercado comparable y evitar el doble conteo.', st: p.st, t: 'VSNM', ods: []}; }
const hasQ = p => p.outs.some(o => o.q != null);
const paOf = p => p.pa != null ? p.pa : vinfo(p).ce;
const varVal = p => { const pa = paOf(p); return pa == null ? null : p.outs.reduce((x, o) => x + (o.q != null ? o.q * pa : 0), 0); };
function memRows(all) {
  const rows = [];
  S.prop.filter(p => p.inc).forEach(p => { const v = vinfo(p), pa = paOf(p);
    p.outs.filter(o => o.n.trim() && (all || o.q != null)).forEach(o => rows.push({code: p.code, st: p.st[0], vr: v.n, out: o.n, unit: o.u || v.u, qty: o.q != null ? o.q : null, pa: pa != null ? pa : null, li: v.li, ce: v.ce, ls: v.ls,
      src: pa == null ? '' : p.pa != null && p.pa !== v.ce ? 'Proxy fijada por la organización' : 'Centroide del Vademécum', tipo: v.t, ods: v.ods || [], obs: ''})); });
  return rows;
}
function renderSum() {
  const P = S.prop, inc = P.filter(p => p.inc), stk = new Set(inc.flatMap(p => p.st)), outs = inc.reduce((a, p) => a + p.outs.length, 0);
  let cards = [[inc.length, 'variables incluidas'], [stk.size, 'grupos de interés'], [outs, 'outputs a medir'], [P.filter(p => p.rel === 'alta').length, 'de relevancia alta']];
  if (S.propMode === 'mem') { const ok = memRows().filter(r => r.pa != null), nq = inc.filter(hasQ).length; cards = [[nq, 'variables con cantidad'], [ok.length, 'outputs que entran en el informe'], [compactEur(ok.reduce((x, r) => x + r.qty * r.pa, 0)), 'valor social provisional'], [inc.length - nq, 'variables sin cantidad']]; }
  $('#propSum').innerHTML = cards.map(([v, l]) => `<div class="card sum"><div class="v">${v}</div><div class="l">${l}</div></div>`).join('');
}
const qsrcHtml = o => o.q != null && o.qsrc && o.qsrc.t ? `<div class="qsrc">${o.auto === false ? 'Cantidad modificada a mano. Dato original' : 'Dato'} de la memoria: «${esc(clip(o.qsrc.t, 200))}»<span class="muted"> · ${esc(o.qsrc.l)}</span></div>` : o.q != null ? '<div class="qsrc">Cantidad introducida a mano.</div>' : '<div class="qsrc warn">La memoria no da una cifra clara para este output. Escríbela si quieres que entre en el informe.</div>';
function renderProp() {
  const P = S.prop, inc = P.filter(p => p.inc), mem = S.propMode === 'mem';
  renderSum();
  $('#p2h').textContent = mem ? 'Propuesta de variables, outputs y cantidades' : 'Propuesta de variables de valor';
  $('#p2p').textContent = mem ? 'Variables de valor y outputs extraídos de la memoria, con la cantidad que da la propia memoria. Arriba están las variables cuya cantidad da la memoria; debajo, las que no tienen cifra. Corrige lo que haga falta y ajusta la proxy si tienes un precio mejor. Al validar se genera el informe con las variables que tengan cantidad.' : 'Variables de valor extraídas de las entrevistas. Marca o desmarca variables, ajusta los grupos de interés que reciben el valor y los outputs que vas a medir. Las proxies y sus intervalos proceden del Vademécum; las cantidades se rellenan después en la plantilla Excel.';
  $('#to3').textContent = mem ? 'Validar y continuar al informe' : 'Continuar a la plantilla';
  $('#memOrg').hidden = !mem;
  const allSt = Array.from(new Set(P.flatMap(p => p.st)));
  $('#filters').innerHTML = `<span class="small muted">Grupo:</span>` + ['Todos', ...allSt].map(g => `<button class="pill" aria-pressed="${S.filter === g}" data-f="${esc(g)}">${esc(g)}${g === 'Todos' ? '' : ' · ' + P.filter(p => p.st.includes(g)).length}</button>`).join('');
  $$('#filters .pill').forEach(b => b.addEventListener('click', () => { S.filter = b.dataset.f; renderProp(); }));
  const shown = P.filter(p => S.filter === 'Todos' || p.st.includes(S.filter));
  const srcTxt = {auto: 'detectada por palabras clave', ia: 'propuesta por Claude', manual: 'añadida manualmente'};
  const card = p => {
    const v = vinfo(p), i = P.indexOf(p);
    const mention = p.men ? Object.entries(p.men).map(([g, c]) => `${esc(g)} (${c})`).join(', ') : '';
    const addOpts = groups().filter(g => !p.st.includes(g)).map(g => `<option>${esc(g)}</option>`).join('');
    return `<article class="card vr ${p.inc ? '' : 'off'}">
      <input type="checkbox" class="chk" id="inc_${i}" ${p.inc ? 'checked' : ''} aria-label="Incluir ${esc(v.n)}">
      <div class="ttl"><span class="code">${esc(v.c)}</span><label class="name" for="inc_${i}">${esc(v.n)}</label><span class="rel ${p.rel || 'manual'}">${p.rel ? 'Relevancia ' + p.rel : 'Manual'}</span><span class="src">${esc(v.a)} · ${srcTxt[p.src] || ''}</span></div>
      <div class="body">
        <div class="chips">${p.st.map(g => `<span class="chip" aria-pressed="true">${esc(g)} <button class="x" data-rmst="${i}|${esc(g)}" aria-label="Quitar ${esc(g)}" style="font-size:14px">×</button></span>`).join('')}
          ${addOpts ? `<select class="inp" data-addst="${i}" style="width:auto;padding:2px 8px;font-size:12.5px;border-radius:999px"><option value="">+ grupo de interés</option>${addOpts}</select>` : ''}${mem && p.st.length > 1 ? `<span class="small muted">En el informe, el valor se asigna a ${esc(p.st[0])}.</span>` : ''}</div>
        <div class="grid2">
          <div class="box"><h4>${mem ? 'Outputs y cantidades según la memoria' : 'Outputs a medir (tipo, sin cifra)'}</h4>
            ${p.outs.map((o, j) => `<div class="outrow${mem ? ' q' : ''}"><input class="inp" data-on="${i}|${j}" value="${esc(o.n)}" aria-label="Output"><input class="inp" data-ou="${i}|${j}" value="${esc(o.u)}" aria-label="Unidad">${mem ? `<input class="inp qin" data-oq="${i}|${j}" value="${o.q != null ? nfq.format(o.q) : ''}" placeholder="Cantidad" inputmode="decimal" aria-label="Cantidad de ${esc(o.n)}">` : ''}<button class="x" data-ro="${i}|${j}" aria-label="Quitar output">×</button></div>${mem ? qsrcHtml(o) : ''}`).join('')}
            <button class="btn sm ghost" data-ao="${i}">+ output</button>
          </div>
          <div class="box"><h4>Proxy del Vademécum</h4>
            <div class="fuzzy">${fuzzySvg(v)}<div class="fz">${v.li != null ? `Inferior <b>${eurU(v.li)}</b> · Centroide <b>${eurU(v.ce)}</b> · Superior <b>${eurU(v.ls)}</b><br><span class="muted">${esc(v.pu)}</span>` : '<span class="muted">Sin intervalo de referencia</span>'}</div></div>
            ${mem ? `<div class="parow"><label class="f">Proxy aplicada (${esc(v.pu)})<input class="inp qin" data-pa="${i}" value="${paOf(p) != null ? nfq.format(paOf(p)) : ''}" placeholder="Sin proxy" inputmode="decimal"></label><div class="vv">Valor<b id="val_${i}">${varVal(p) != null ? eur(varVal(p)) : '—'}</b></div></div>` : ''}
            <p style="margin:6px 0 0">${esc(v.px)}</p>
            <details style="margin-top:6px"><summary class="small" style="cursor:pointer;color:var(--blue)">Cautela de aplicación</summary><p class="small" style="margin:6px 0 0">${esc(v.cau)}</p></details>
          </div>
        </div>
        ${p.just ? `<div class="just">${esc(p.just)}</div>` : ''}
        ${p.datos && p.datos.length ? `<div class="box datos"><h4>Datos localizados en los documentos</h4>${p.datos.map(x => `<div class="dato">${esc(x.texto)}<span class="muted"> · ${esc(x.fuente)}</span></div>`).join('')}</div>` : ''}
        ${p.ev && p.ev.length ? `<details class="ev"><summary>${p.ev.length} evidencia(s) en los documentos${p.ndocs ? ' · aparece en ' + p.ndocs + ' documento(s)' : ''}${mention ? ' · grupos: ' + mention : ''}</summary>${p.ev.map(e => `<blockquote>«${esc(e.t)}»<cite>${e.g ? esc(e.g) + ' · ' : ''}${esc(e.l)}</cite></blockquote>`).join('')}</details>` : ''}
      </div></article>`;
  };
  const empty = `<div class="card" style="padding:22px"><p style="margin:0">${P.length ? 'Ninguna variable para este grupo.' : 'Todavía no hay propuesta. Analiza las entrevistas o la memoria en el paso 1, o añade variables del Vademécum aquí abajo.'}</p></div>`;
  if (!shown.length) $('#vList').innerHTML = empty;
  else if (mem) {
    const A = shown.filter(hasQ), B = shown.filter(p => !hasQ(p));
    $('#vList').innerHTML = `<div class="vsec"><h3>Variables con outputs en la memoria <span class="mono">${A.length}</span></h3><p>La memoria da la cantidad de estos outputs. Revisa cada cifra con la frase de la que procede.</p></div>`
      + (A.length ? A.map(card).join('') : '<div class="card" style="padding:16px"><p style="margin:0" class="muted">La memoria no da ninguna cifra utilizable. Escribe las cantidades en las variables de abajo.</p></div>')
      + (B.length ? `<div class="vsec low"><h3>Variables sin outputs en la memoria <span class="mono">${B.length}</span></h3><p>La memoria describe estas actividades, pero no da una cifra en la unidad del output. Puedes escribir la cantidad para incluirlas o generar el informe solo con las de arriba: las que queden sin cantidad no entran en el cálculo.</p>${A.length ? '<div><button class="btn sm" id="to3b">Generar el informe solo con las variables con cantidad</button></div>' : ''}</div>` + B.map(card).join('') : '');
    const b2 = $('#to3b'); if (b2) b2.addEventListener('click', () => { window.scrollTo(0, 0); $('#to3').click(); });
  } else $('#vList').innerHTML = shown.map(card).join('');
  bindProp();
  // resto
  const rb = $('#restoBox');
  const rest = S.extra.length ? S.extra.map(r => `<li><b>${esc(r.aspecto)}</b>${r.grupo ? ' <span class="muted">· ' + esc(r.grupo) + '</span>' : ''}<br><span class="small">${esc(r.tratamiento)}</span></li>`)
    : S.resto.map(r => `<li><b>${esc(r.n)}</b> <span class="mono small muted">${esc(r.c)}</span><br><span class="small">${esc(r.tr)}</span>${r.ev[0] ? `<br><span class="small muted">«${esc(r.ev[0].t)}» · ${esc(r.ev[0].g)}</span>` : ''}</li>`);
  rb.hidden = !rest.length;
  rb.innerHTML = `<h3 style="font-size:17px;font-weight:600">Aspectos de valor que no se monetizan por separado</h3><p class="small muted" style="margin:0">Se recogen en el informe como valor intangible, según la hoja «Resto» del Vademécum.</p><ul style="margin:0;padding-left:18px">${rest.join('')}</ul>`;
  $('#addSel').innerHTML = VAD.filter(v => !P.some(p => p.code === v.c)).map(v => `<option value="${v.c}">${v.c} · ${esc(v.n)}</option>`).join('');
  $('#cvSt').innerHTML = groups().map(g => `<option>${esc(g)}</option>`).join('');
  $('#to3').disabled = !inc.length;
}
function bindProp() {
  const P = S.prop, upd = () => { save(); renderProp(); };
  $$('#vList .chk').forEach(c => c.addEventListener('change', () => { P[+c.id.split('_')[1]].inc = c.checked; upd(); }));
  $$('[data-rmst]').forEach(b => b.addEventListener('click', () => { const [i, g] = b.dataset.rmst.split('|'); const p = P[+i]; if (p.st.length > 1) { p.st = p.st.filter(x => x !== g); upd(); } }));
  $$('[data-addst]').forEach(s => s.addEventListener('change', () => { if (s.value) { P[+s.dataset.addst].st.push(s.value); upd(); } }));
  $$('[data-on]').forEach(x => x.addEventListener('input', () => { const [i, j] = x.dataset.on.split('|'); P[+i].outs[+j].n = x.value; save(); }));
  $$('[data-ou]').forEach(x => x.addEventListener('input', () => { const [i, j] = x.dataset.ou.split('|'); P[+i].outs[+j].u = x.value; save(); }));
  const live = i => { const el = $('#val_' + i); if (el) { const x = varVal(P[i]); el.textContent = x != null ? eur(x) : '—'; } renderSum(); save(); };
  $$('[data-oq]').forEach(x => x.addEventListener('input', () => { const [i, j] = x.dataset.oq.split('|'), o = P[+i].outs[+j]; o.q = toNum(x.value); o.auto = false; live(+i); }));
  $$('[data-pa]').forEach(x => x.addEventListener('input', () => { const i = +x.dataset.pa, n = toNum(x.value); if (n == null) delete P[i].pa; else P[i].pa = n; live(i); }));
  $$('[data-ro]').forEach(b => b.addEventListener('click', () => { const [i, j] = b.dataset.ro.split('|'); const p = P[+i]; if (p.outs.length > 1) { p.outs.splice(+j, 1); upd(); } }));
  $$('[data-ao]').forEach(b => b.addEventListener('click', () => { const p = P[+b.dataset.ao]; const v = vinfo(p); p.outs.push({n: '', u: v.u}); upd(); }));
}
$('#addVar').addEventListener('click', () => {
  const c = $('#addSel').value; if (!c) return; const v = byCode[c];
  S.prop.push({code: c, inc: true, st: [...v.st], score: 0, rel: '', ev: [], src: 'manual', just: '', outs: [{n: v.o, u: v.u}]}); S.filter = 'Todos'; save(); renderProp();
});
$('#cvAdd').addEventListener('click', () => {
  const n = $('#cvName').value.trim(); if (!n) { $('#cvName').focus(); return; }
  const k = 'P' + String(S.prop.filter(p => p.custom).length + 1).padStart(2, '0');
  S.prop.push({code: k, custom: true, name: n, inc: true, st: [$('#cvSt').value], score: 0, rel: '', ev: [], src: 'manual', just: '', outs: [{n: $('#cvOut').value.trim() || n, u: $('#cvUnit').value.trim() || 'Unidad'}]});
  ['#cvName', '#cvOut', '#cvUnit'].forEach(s => $(s).value = ''); save(); renderProp();
});
$('#to3').addEventListener('click', () => {
  if (S.propMode !== 'mem') { go(3); return; }
  const st = $('#st2'), rows = memRows();
  if (!rows.some(r => r.qty != null && r.pa != null)) { status(st, 'Ningún output tiene cantidad y proxy. Escribe al menos una cantidad para generar el informe.', 'err'); return; }
  const P = S.prop.filter(p => p.inc && hasQ(p)), sinDato = S.prop.filter(p => p.inc && !hasQ(p)).map(p => p.code + ' ' + vinfo(p).n);
  const meta = {items: P.map(p => ({code: p.code, st: p.st, ev: (p.ev || []).slice(0, 4)})), resto: S.extra.length ? S.extra.map(r => ({n: r.aspecto, g: r.grupo, tr: r.tratamiento})) : S.resto.map(r => ({n: r.n, g: '', tr: r.tr}))};
  setNm({rows, org: {nombre: S.org.nombre || '', periodo: S.org.periodo || '', ambito: S.org.ambito || '', autor: S.org.autor || '', ingresos: S.org.ingresos != null ? S.org.ingresos : null, fecha: ''}, meta, fromMem: true, sinDato});
  S.inc.n = true; save(); status(st, ''); go(4);
  status($('#st6'), 'Valor de No Mercado validado con las cantidades de la memoria. Revisa qué entra en el informe y genera el informe.', 'ok');
});

