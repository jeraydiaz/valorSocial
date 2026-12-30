/* Edición */
const ALLOWED = new Set(['P', 'B', 'STRONG', 'I', 'EM', 'U', 'UL', 'OL', 'LI', 'BR', 'BLOCKQUOTE', 'CITE', 'SPAN', 'DIV', 'A', 'H3', 'SMALL']);
function clean(html) {
  const doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
  const walk = el => Array.from(el.children).forEach(c => {
    if (!ALLOWED.has(c.tagName)) { c.replaceWith(...Array.from(c.childNodes)); return; }
    Array.from(c.attributes).forEach(a => { if (!(c.tagName === 'A' && a.name === 'href' && /^https?:/i.test(a.value)) && a.name !== 'class') c.removeAttribute(a.name); });
    walk(c);
  });
  const root = doc.body.firstChild; walk(root); walk(root); return root.innerHTML;
}
const saveEdit = debounce(el => { S.edits[el.dataset.ed] = clean(el.innerHTML); save(); }, 400);
function applyEdit() {
  const on = $('#editTog').checked; $('#report').classList.toggle('edit-on', on);
  $$('#report [data-ed]').forEach(el => { if (on) { el.setAttribute('contenteditable', 'true'); el.oninput = () => saveEdit(el); } else { el.removeAttribute('contenteditable'); el.oninput = null; } });
}
$('#editTog').addEventListener('change', () => { applyEdit(); status($('#st5'), $('#editTog').checked ? 'Modo edición: haz clic en cualquier texto con borde punteado para editarlo. Los cambios se guardan en este navegador.' : ''); });
$('#resetTxt').addEventListener('click', () => { S.edits = {}; save(); renderReport(); status($('#st5'), 'Textos restablecidos a los generados automáticamente.', 'ok'); });
/* Logos */
function renderLogos() {
  $('#logoThumbs').innerHTML = S.logos.map((l, i) => `<span class="logo-th"><img src="${l.src}" alt="${esc(l.name)}"><button data-rl="${i}" aria-label="Quitar logo ${esc(l.name)}">×</button></span>`).join('');
  $$('[data-rl]').forEach(b => b.addEventListener('click', () => { S.logos.splice(+b.dataset.rl, 1); store.set('logos', S.logos); renderReport(); }));
}
$('#addLogo').addEventListener('click', () => $('#logoIn').click());
$('#logoIn').addEventListener('change', async e => {
  const files = Array.from(e.target.files).slice(0, Math.max(0, 5 - S.logos.length)); e.target.value = '';
  for (const f of files) {
    if (f.size > 3e6) { status($('#st5'), f.name + ' supera 3 MB; usa una versión más ligera.', 'err'); continue; }
    const src = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); });
    S.logos.push({name: f.name, src});
  }
  if (!store.set('logos', S.logos)) status($('#st5'), 'Logos añadidos. Son grandes para guardarlos en el navegador: se perderán al recargar.', 'warn');
  renderReport();
});
