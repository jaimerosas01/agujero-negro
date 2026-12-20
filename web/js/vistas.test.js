import assert from "node:assert/strict";
import test from "node:test";

import { escribirVista, leerVista } from "./vistas.js";

test("la vista se conserva al escribirla y leerla", () => {
  const vista = {
    r: 18.5,
    inclinacion: 37,
    acimut: 225,
    giro: 0.73,
    temperatura: 12300,
    cielo: false,
    rejilla: true,
    disco: true,
    doppler: false,
    corrimientoGrav: true,
    movimiento: false
  };

  assert.deepEqual(leerVista(escribirVista(vista)), vista);
});

test("los enlaces llevan como mucho dos decimales", () => {
  const texto = escribirVista({ r: 24.261226388505337, inclinacion: 62.81126, acimut: 359.999 });
  assert.match(texto, /^r=24\.26&inclinacion=62\.81&acimut=360&temperatura=4500&giro=0\.00&/);
  assert.equal(leerVista(texto).acimut, 0);
});

test("la lectura tolera valores ausentes, no numericos y no finitos", () => {
  assert.deepEqual(leerVista("r=no-es-numero&inclinacion=Infinity&acimut=NaN&giro=Infinity&temperatura="), {
    r: 40,
    inclinacion: 80,
    acimut: 0,
    giro: 0,
    temperatura: 4500,
    cielo: true,
    rejilla: false,
    disco: true,
    doppler: true,
    corrimientoGrav: true,
    movimiento: null
  });
});

test("limita los valores fuera de rango y normaliza el acimut", () => {
  assert.deepEqual(leerVista("#r=1&inclinacion=220&acimut=-45&giro=1.5&temperatura=30000"), {
    r: 3,
    inclinacion: 180,
    acimut: 315,
    giro: 0.99,
    temperatura: 20000,
    cielo: true,
    rejilla: false,
    disco: true,
    doppler: true,
    corrimientoGrav: true,
    movimiento: null
  });
});

test("acepta los extremos de todos los rangos", () => {
  assert.deepEqual(leerVista("r=3&inclinacion=0&acimut=360&giro=0&temperatura=2000"), {
    r: 3,
    inclinacion: 0,
    acimut: 0,
    giro: 0,
    temperatura: 2000,
    cielo: true,
    rejilla: false,
    disco: true,
    doppler: true,
    corrimientoGrav: true,
    movimiento: null
  });
  assert.deepEqual(leerVista("r=100&inclinacion=180&acimut=359&giro=0.99&temperatura=20000"), {
    r: 100,
    inclinacion: 180,
    acimut: 359,
    giro: 0.99,
    temperatura: 20000,
    cielo: true,
    rejilla: false,
    disco: true,
    doppler: true,
    corrimientoGrav: true,
    movimiento: null
  });
});

test("una vista parcial conserva los valores iniciales que faltan", () => {
  assert.deepEqual(leerVista("r=50&rejilla=1&disco=0"), {
    r: 50,
    inclinacion: 80,
    acimut: 0,
    giro: 0,
    temperatura: 4500,
    cielo: true,
    rejilla: true,
    disco: false,
    doppler: true,
    corrimientoGrav: true,
    movimiento: null
  });
});

test("la vista serializa el movimiento y devuelve null si el enlace lo omite", () => {
  assert.match(escribirVista({ movimiento: true }), /(?:^|&)movimiento=1$/);
  assert.equal(leerVista("movimiento=1").movimiento, true);
  assert.equal(leerVista("#movimiento=0").movimiento, false);
  assert.equal(leerVista("r=50").movimiento, null);
});

test("el giro se serializa con dos decimales y sin giro es el valor predeterminado", () => {
  assert.match(escribirVista({ giro: 0.9 }), /(?:^|&)giro=0\.90(?:&|$)/);
  assert.match(escribirVista({ giro: 0.95 }), /(?:^|&)giro=0\.95(?:&|$)/);
  assert.equal(leerVista("giro=0.95").giro, 0.95);
  assert.equal(leerVista("giro=inválido").giro, 0);
  assert.equal(leerVista("r=50").giro, 0);
});
