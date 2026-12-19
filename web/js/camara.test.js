import assert from "node:assert/strict";
import test from "node:test";
import { baseCamara, direccionPixel } from "./camara.js";

function productoPunto(a, b) {
  return a.reduce((suma, componente, indice) => suma + componente * b[indice], 0);
}

function productoCruz(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

test("la base de la camara es ortonormal y dextrógira", () => {
  for (const inclinacion of [0, 0.3, Math.PI / 2, Math.PI]) {
    const base = baseCamara(inclinacion, 1.2);

    for (const vector of [base.radial, base.adelante, base.derecha, base.arriba]) {
      assert.ok(Math.abs(productoPunto(vector, vector) - 1) < 1e-12);
    }

    assert.ok(Math.abs(productoPunto(base.radial, base.derecha)) < 1e-12);
    assert.ok(Math.abs(productoPunto(base.radial, base.arriba)) < 1e-12);
    assert.ok(Math.abs(productoPunto(base.derecha, base.arriba)) < 1e-12);

    const derechaPorArriba = productoCruz(base.adelante, base.arriba);
    base.derecha.forEach((componente, indice) => {
      assert.ok(Math.abs(componente - derechaPorArriba[indice]) < 1e-12);
    });
  }
});

test("la base de la camara queda definida sobre el eje", () => {
  const base = baseCamara(0, 0.7);

  const esperados = [
    [base.radial, [0, 0, 1]],
    [base.adelante, [0, 0, -1]],
    [base.derecha, [-Math.sin(0.7), Math.cos(0.7), 0]]
  ];

  for (const [actual, esperado] of esperados) {
    actual.forEach((componente, indice) => {
      assert.ok(Math.abs(componente - esperado[indice]) < 1e-12);
    });
  }
});

test("el centro de la imagen apunta hacia adelante", () => {
  const base = baseCamara(0.8, 1.1);
  const direccion = direccionPixel(400, 300, 800, 600, Math.PI / 3, base);

  direccion.forEach((componente, indice) => {
    assert.ok(Math.abs(componente - base.adelante[indice]) < 1e-12);
  });
});
