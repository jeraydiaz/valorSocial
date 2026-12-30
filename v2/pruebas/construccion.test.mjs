import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import vm from 'node:vm';
import { componer, construir, ORDEN, RAIZ, VARIANTES } from '../scripts/construir.mjs';

const tmp = mkdtempSync(join(tmpdir(), 'valor-social-'));
after(() => rmSync(tmp, { recursive: true, force: true }));
const leer = (...r) => readFileSync(join(...r), 'utf8');

test('cada fragmento de src/ figura en orden.json', () => {
  for (const base of ['comun', ...VARIANTES.map(v => `variantes/${v}`)]) {
    for (const tipo of ['js', 'html']) {
      let archivos = [];
      try { archivos = readdirSync(join(RAIZ, 'src', base, tipo), { recursive: true }); } catch { continue; }
      for (const a of archivos.map(String).filter(a => a.endsWith('.' + tipo))) {
        const nombre = a.replaceAll('\\', '/').slice(0, -tipo.length - 1);
        assert.ok(ORDEN[tipo].includes(nombre), `${base}/${tipo}/${a} no está en orden.json`);
      }
    }
  }
});

for (const variante of VARIANTES) {
  test(`${variante}: JavaScript válido, sin marcadores y con todos los id presentes en el HTML`, () => {
    const { html, js } = componer(variante);
    new vm.Script(js, { filename: `${variante}.js` });
    assert.doesNotMatch(html + js, /\{\{[a-z0-9_]+\}\}/);
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
    const creados = new Set([...js.matchAll(/\bid="([\w-]+)"/g)].map(m => m[1]));
    for (const [, id] of js.matchAll(/\$\('#([\w-]+)'\)/g)) {
      assert.ok(ids.has(id) || creados.has(id) || id === 'rep-css', `#${id} no existe en el HTML`);
    }
  });
}

test('dev no se indexa y prod sí', () => {
  const dev = construir({ entorno: 'dev', destino: join(tmp, 'dev') });
  const prod = construir({ entorno: 'prod', destino: join(tmp, 'prod') });
  assert.match(leer(dev, 'robots.txt'), /Disallow: \//);
  assert.match(leer(prod, 'robots.txt'), /Allow: \//);
  for (const p of ['index.html', ...VARIANTES.map(v => `${v}/index.html`)]) {
    assert.match(leer(dev, p), /noindex/);
    assert.doesNotMatch(leer(prod, p), /noindex/);
    assert.match(leer(prod, p), /Content-Security-Policy/);
  }
});

test('los recursos enlazados existen', () => {
  const dir = construir({ entorno: 'prod', destino: join(tmp, 'enlaces') });
  for (const p of ['index.html', '404.html', ...VARIANTES.map(v => `${v}/index.html`)]) {
    for (const [, ruta] of leer(dir, p).matchAll(/(?:href|src)="\/([^"]+)"/g)) assert.ok(leer(dir, ruta).length, ruta);
  }
});

test('un entorno desconocido detiene la construcción', () => {
  assert.throws(() => construir({ entorno: 'pre', destino: join(tmp, 'x') }), /ENTORNO no válido/);
});
