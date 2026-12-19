import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { baseCamara } from "./camara.js";
import { desviacion, direccionCielo, iniciarRayo, trazarRayo } from "./fisica.js";

const referencia = JSON.parse(
  readFileSync(new URL("../../pruebas/referencia.json", import.meta.url), "utf8")
);

test("los 21 rayos coinciden con la referencia", () => {
  assert.equal(referencia.rayos.length, 21);

  for (const esperado of referencia.rayos) {
    const actual = desviacion(esperado.b);
    assert.equal(actual.cae, esperado.cae, `cae para b=${esperado.b}`);
    if (esperado.cae) {
      assert.equal(actual.desviacion, null, `desviacion para b=${esperado.b}`);
      assert.equal(actual.rMin, null, `rMin para b=${esperado.b}`);
    } else {
      assert.ok(
        Math.abs(actual.desviacion - esperado.desviacion) < 1e-9,
        `desviacion para b=${esperado.b}`
      );
      assert.ok(
        Math.abs(actual.rMin - esperado.r_min) < 1e-9,
        `rMin para b=${esperado.b}`
      );
    }
  }
});

test("la desviacion exige un parametro de impacto positivo", () => {
  for (const b of [0, -1]) {
    assert.throws(() => desviacion(b), /b debe ser mayor que cero/);
  }
});

// Direccion de mirada que forma un angulo alfa con el centro, hacia la derecha.
function mirada(base, alfa) {
  return base.adelante.map((v, i) => Math.cos(alfa) * v + Math.sin(alfa) * base.derecha[i]);
}

test("el borde de la sombra esta donde predice la teoria", () => {
  const base = baseCamara(1.1, 0.6);
  for (const r of [4, 6, 10, 50]) {
    const alfa = Math.asin(3 * Math.sqrt(3) * Math.sqrt(1 - 2 / r) / r);
    for (const [desvio, cae] of [[-1e-5, true], [1e-5, false]]) {
      const { u0, du0 } = iniciarRayo(r, mirada(base, alfa + desvio), base.radial);
      assert.equal(trazarRayo(u0, du0).cae, cae, `r=${r}, desvio=${desvio}`);
    }
  }
});

test("el anillo de Einstein muestra el punto de detras del agujero", () => {
  const base = baseCamara(1.1, 0.6);
  const alfa = 29.8283178854592 * Math.PI / 180; // r = 20, fisica/04, seccion 4.5
  const { u0, du0, e2 } = iniciarRayo(20, mirada(base, alfa), base.radial);
  const d = direccionCielo(trazarRayo(u0, du0).phiFinal, base.radial, e2);
  d.forEach((v, i) => assert.ok(Math.abs(v - base.adelante[i]) < 1e-6));
});

test("un rayo casi radial no define plano", () => {
  const base = baseCamara(1.1, 0.6);
  const { du0, e2, cosA } = iniciarRayo(20, base.adelante, base.radial);
  assert.equal(du0, null);
  assert.equal(e2, null);
  assert.ok(cosA > 0);
});
