import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { desviacion } from "./fisica.js";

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
