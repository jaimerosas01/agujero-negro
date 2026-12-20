import test from "node:test";
import assert from "node:assert/strict";
import { crearTexturaGas } from "./gas.js";

const ANCHO = 256;
const ALTO = 64;
const { datos } = crearTexturaGas(ANCHO, ALTO);

test("la textura es reproducible y ocupa todo el rango", () => {
  assert.deepEqual(crearTexturaGas(ANCHO, ALTO).datos, datos);
  for (const canal of [0, 1]) {
    const valores = datos.filter((_, i) => i % 2 === canal);
    assert.equal(Math.min(...valores), 0);
    assert.equal(Math.max(...valores), 255);
  }
});

test("no hay costura al dar la vuelta, ni en acimut ni en radio", () => {
  const valor = (i, j) => datos[2 * (j * ANCHO + i)];
  const media = (n, f) => Array.from({ length: n }, (_, k) => f(k)).reduce((a, b) => a + b) / n;
  const saltoX = (i) => media(ALTO, (j) => Math.abs(valor(i, j) - valor((i + 1) % ANCHO, j)));
  const saltoY = (j) => media(ANCHO, (i) => Math.abs(valor(i, j) - valor(i, (j + 1) % ALTO)));
  const tipicoX = media(ANCHO - 1, saltoX);
  const tipicoY = media(ALTO - 1, saltoY);
  assert.ok(saltoX(ANCHO - 1) < 2.5 * tipicoX);
  assert.ok(saltoY(ALTO - 1) < 2.5 * tipicoY);
});
