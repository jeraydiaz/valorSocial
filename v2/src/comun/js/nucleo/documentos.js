const mkDoc = d => { const text = d.blocks.map(b => b.t).join('\n'); return {id: uid(), name: d.name, kind: d.kind, tipo: d.tipo || 'ent', group: d.group || '', blocks: d.blocks, words: wc(text), heads: new Set(d.blocks.map(b => b.h).filter(Boolean)).size}; };
const wc = t => (String(t).trim().match(/\S+/g) || []).length;
if (!S.docs) { S.docs = DEMO_DOCS.map(mkDoc); S.demo = true; }
S.docs.forEach(d => { if (!d.tipo) d.tipo = !d.group && /memoria|informe anual/i.test(d.name) ? 'mem' : 'ent'; });
const docsNow = () => S.docs.filter(d => d.tipo === S.mode);
const memFlow = () => (S.analyzed ? S.propMode : S.mode) === 'mem';

const groups = () => Array.from(new Set([...STAKE, ...S.docs.map(d => d.group).filter(Boolean)]));

