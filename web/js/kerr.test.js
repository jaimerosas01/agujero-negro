import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { direccionCielo, iniciarRayo, trazarRayo } from "./fisica.js";
import { baseCamara } from "./camara.js";
import { flujoKerr, radioIsco, tablaTemperatura, trazarRayoKerr, velocidadAngular } from "./kerr.js";

const referenciaKerr = JSON.parse(
  readFileSync(new URL("../../pruebas/referencia-kerr.json", import.meta.url), "utf8")
);
const local = (alfa, beta) => [
  -Math.cos(alfa), Math.sin(alfa) * Math.cos(beta), Math.sin(alfa) * Math.sin(beta)
];
const cerca = (a, b, tolerancia) => a.forEach((v, i) =>
  assert.ok(Math.abs(v - b[i]) < tolerancia, `${a} frente a ${b}`));

test("borde interior del disco", () => {
  assert.ok(Math.abs(radioIsco(0) - 6) < 1e-12);
  assert.ok(Math.abs(radioIsco(0.9) - 2.32088) < 1e-5);
  assert.ok(Math.abs(radioIsco(0.99) - 1.4545) < 1e-5);
});

test("el brillo coincide con la integral de Page y Thorne", () => {
  const raiz = (r, a) => Math.sqrt(1 - 3 / r + 2 * a * r ** -1.5);
  const E = (r, a) => (1 - 2 / r + a * r ** -1.5) / raiz(r, a);
  const L = (r, a) => Math.sqrt(r) * (1 - 2 * a * r ** -1.5 + (a / r) ** 2) / raiz(r, a);
  const derivada = (f, r, a) => (f(r + 1e-5, a) - f(r - 1e-5, a)) / 2e-5;
  for (const a of [0, 0.5, 0.95]) {
    const r0 = radioIsco(a);
    const flujo = (r) => {
      const n = 2000;
      let suma = 0;
      for (let i = 0; i < n; i += 1) {
        const x = r0 + (r - r0) * (i + 0.5) / n;
        suma += (E(x, a) - velocidadAngular(x, a) * L(x, a)) * derivada(L, x, a);
      }
      const energia = E(r, a) - velocidadAngular(r, a) * L(r, a);
      return -derivada(velocidadAngular, r, a) / r / energia ** 2 * suma * (r - r0) / n;
    };
    const cociente = flujo(20) / flujoKerr(20, a);
    for (const r of [1.2 * r0, 2 * r0]) {
      assert.ok(Math.abs(flujo(r) / flujoKerr(r, a) / cociente - 1) < 1e-4);
    }
  }
});

test("la tabla de temperatura empieza en 0 y su maximo es 1", () => {
  const tabla = tablaTemperatura(0.9, 20);
  assert.equal(tabla[0], 0);
  assert.equal(Math.max(...tabla), 1);
});

test("rayos de referencia con giro", () => {
  cerca(trazarRayoKerr(0.9, 30, 1.4, local(0.3, 0.5)).d, [-0.81795059, -0.40999706, -0.40355823], 1e-7);
  cerca(trazarRayoKerr(0.99, 10, 0.6, local(0.8, 2)).d, [-0.65836972, 0.01423957, -0.75255999], 1e-7);
  assert.ok(trazarRayoKerr(0.9, 30, 1.4, local(0.2, 0)).cae);
  assert.ok(!trazarRayoKerr(0.9, 30, 1.4, local(0.2, Math.PI)).cae);
});

test("sin giro coincide con fisica.js", () => {
  const base = baseCamara(1.1, 0);
  for (const beta of [0.8, 2.5, 4]) {
    const n = local(0.35, beta);
    const mundo = [0, 1, 2].map((i) =>
      n[0] * base.radial[i] + n[1] * base.derecha[i] + n[2] * base.arriba[i]);
    const inicial = iniciarRayo(20, mundo, base.radial);
    const rayo = trazarRayo(inicial.u0, inicial.du0);
    cerca(trazarRayoKerr(0, 20, 1.1, n).d, direccionCielo(rayo.phiFinal, base.radial, inicial.e2), 1e-8);
  }
});

test("los 560 rayos de referencia con giro", () => {
  assert.equal(referenciaKerr.rayos.length, 560);
  for (const esperado of referenciaKerr.rayos) {
    const actual = trazarRayoKerr(
      esperado.giro,
      esperado.r,
      esperado.inclinacion,
      esperado.n
    );
    assert.equal(actual.cae, esperado.cae, `cae con giro=${esperado.giro}, r=${esperado.r}`);
    if (esperado.cae) {
      assert.equal(actual.d, null, `d con giro=${esperado.giro}, r=${esperado.r}`);
    } else {
      cerca(actual.d, esperado.d, 1e-7);
    }
  }
});
