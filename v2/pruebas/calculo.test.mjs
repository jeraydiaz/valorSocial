/** Fija los resultados del cálculo de cada variante. Si uno cambia, debe ser una decisión metodológica consciente. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { rellenar, rutaFragmento, VARIANTES } from '../scripts/construir.mjs';

const FRAGMENTOS = ['datos/vademecum', 'datos/aspectos-no-monetizables', 'datos/criterios', 'datos/grupos-de-interes', 'datos/ods',
  'datos/vademecum-ampliacion', 'nucleo/utilidades', 'mercado/matriz-mefv', 'mercado/partidas-de-la-cuenta', 'mercado/partidas-extra', 'mercado/calculo'];

function cargar(variante) {
  const js = FRAGMENTOS.map(n => rutaFragmento(variante, 'js', n)).filter(Boolean)
    .map(r => rellenar(readFileSync(r, 'utf8'), { prefijo_almacen: 'prueba' }, r)).join('');
  const ctx = vm.createContext({ document: {}, S: { mk: null } });
  return vm.runInContext(`${js}\n;({ VAD, RESTO, STAKE, MEFV, mkCalc, S })`, ctx);
}

const CUENTA = { incn: 5200000, aprov: 1100000, sueldos: 2300000, cargas: 700000, otrosGas: 600000, tributos: 40000,
  amort: 150000, gasFin: 20000, impBen: 30000, resultado: 300000, ayudas: 100000 };

for (const variante of VARIANTES) {
  test(`${variante}: el Vademécum es coherente`, () => {
    const { VAD, RESTO, STAKE } = cargar(variante);
    const codigos = VAD.map(v => v.c);
    assert.equal(new Set(codigos).size, codigos.length, 'hay códigos repetidos');
    assert.ok(RESTO.length && STAKE.length);
    for (const v of VAD) {
      assert.ok(v.n && v.o && v.u, `${v.c} está incompleta`);
      assert.ok(['VSM', 'VSNM'].includes(v.t), `${v.c}: tipo ${v.t}`);
      for (const s of v.st) assert.ok(STAKE.includes(s), `${v.c}: grupo desconocido «${s}»`);
      if (v.li != null && v.ls != null) assert.ok(v.li <= v.ls, `${v.c}: intervalo invertido`);
    }
  });

  test(`${variante}: el Valor de Mercado no cambia`, () => {
    const { MEFV, mkCalc, S } = cargar(variante);
    S.mk = { pl: { ...CUENTA }, extra: {}, sect: [{ s: MEFV[0][0], w: 100 }], base: null, inv: null };
    const r = mkCalc();
    assert.equal(r.directo, 3640000);
    assert.equal(r.base, 1660000);
    assert.equal(Math.round(r.indirecto), 581797);
    assert.equal(r.total, r.directo + r.indirecto);
  });
}
