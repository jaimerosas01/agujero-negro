// Agujero negro que gira (giro a entre 0 y 0,99), en unidades G = c = M = 1.
// Luz: fisica/09-kerr.md. Disco: fisica/10-disco-kerr.md.

import { direccionPixel } from "./camara.js";

const H_MAX = 0.002;
const PASOS_MAX = 200000;

// Ultima orbita estable en el sentido del giro (seccion 10.1).
export function radioIsco(giro) {
  const z1 = 1 + Math.cbrt(1 - giro * giro) * (Math.cbrt(1 + giro) + Math.cbrt(1 - giro));
  const z2 = Math.sqrt(3 * giro * giro + z1 * z1);
  return 3 + z2 - Math.sqrt((3 - z1) * (3 + z1 + 2 * z2));
}

export function velocidadAngular(r, giro) {
  return 1 / (r * Math.sqrt(r) + giro);
}

// Energia emitida por unidad de superficie, salvo un factor constante (seccion 10.3).
export function flujoKerr(r, giro) {
  const a = Math.max(giro, 1e-6); // la formula tiene un 0/0 evitable en a = 0
  const angulo = Math.acos(a);
  const raices = [
    2 * Math.cos((angulo - Math.PI) / 3),
    2 * Math.cos((angulo + Math.PI) / 3),
    -2 * Math.cos(angulo / 3)
  ];
  const x = Math.sqrt(r);
  const x0 = Math.sqrt(radioIsco(giro));
  if (x <= x0) {
    return 0;
  }
  let corchete = x - x0 - 1.5 * a * Math.log(x / x0);
  raices.forEach((xi, i) => {
    const xj = raices[(i + 1) % 3];
    const xk = raices[(i + 2) % 3];
    corchete -= 3 * (xi - a) ** 2 / (xi * (xi - xj) * (xi - xk)) * Math.log((x - xi) / (x0 - xi));
  });
  return Math.max(corchete, 0) / (r * r * (x ** 3 - 3 * x + 2 * a));
}

// T / Tmax entre los dos bordes. La columna i corresponde a
// r = rInt + (rExt - rInt) s^2, con s = i / (n - 1): T es casi recta en s.
export function tablaTemperatura(giro, rExt, n = 512) {
  const rInt = radioIsco(giro);
  const flujos = Float64Array.from({ length: n }, (_, i) =>
    flujoKerr(rInt + (rExt - rInt) * (i / (n - 1)) ** 2, giro));
  const maximo = Math.max(...flujos);
  return Float32Array.from(flujos, (f) => (f / maximo) ** 0.25);
}

// Estado [u, du, nx, ny, nz, dnx, dny, dnz, arrastre]; n local = [fuera, derecha, arriba].
export function iniciarRayoKerr(giro, r, inclinacion, n) {
  const s = Math.sin(inclinacion);
  const c = Math.cos(inclinacion);
  const sigma = r * r + giro * giro * c * c;
  const delta = r * r - 2 * r + giro * giro;
  const n2 = 1 - 2 * r / sigma;
  const chi = -n[1] * Math.sqrt(delta) / n2 - 2 * giro * r * s / (sigma * n2);
  const p = n[2] * Math.sqrt(sigma / n2);
  return {
    xi: s * chi,
    eta: p * p - giro * giro * c * c + c * c * chi * chi,
    estado: [1 / r, -n[0] * Math.sqrt(sigma * delta / n2) / (r * r), s, 0, c, -c * p, -chi, s * p, 0]
  };
}

export function derivadasKerr(e, giro, xi, eta) {
  const [u, du, x, y, z, vx, vy, vz] = e;
  const a2 = giro * giro;
  const k = -(vx * vx + vy * vy + vz * vz + a2 * z * z);
  return [
    du,
    u * (a2 - xi * xi - eta + u * (3 * ((xi - giro) ** 2 + eta) - 2 * a2 * eta * u)),
    vx, vy, vz,
    k * x, k * y, k * z + a2 * z,
    -giro * u * (2 - giro * xi * u) / (1 - 2 * u + a2 * u * u)
  ];
}

export function trazarRayoKerr(giro, r, inclinacion, n, hMax = H_MAX) {
  const { xi, eta, estado } = iniciarRayoKerr(giro, r, inclinacion, n);
  const uCaptura = 1 / (1.00005 * (1 + Math.sqrt(1 - giro * giro)));
  const f = (y) => derivadasKerr(y, giro, xi, eta);
  const suma = (y, h, k) => y.map((v, i) => v + h * k[i]);
  let e = estado;
  for (let pasos = 1; pasos <= PASOS_MAX; pasos += 1) {
    const h = hMax / (Math.hypot(e[5], e[6], e[7]) + 5 * Math.abs(e[1]));
    const k1 = f(e);
    const k2 = f(suma(e, h / 2, k1));
    const k3 = f(suma(e, h / 2, k2));
    const k4 = f(suma(e, h, k3));
    e = e.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    if (e[0] >= uCaptura) {
      return { cae: true, d: null, xi, eta, pasos };
    }
    if (e[0] <= 0) {
      e = suma(e, -e[0] / e[1], f(e));
      const m = Math.hypot(e[2], e[3], e[4]);
      const c = Math.cos(e[8]);
      const s = Math.sin(e[8]);
      const d = [(e[2] * c - e[3] * s) / m, (e[2] * s + e[3] * c) / m, e[4] / m];
      return { cae: false, d, xi, eta, pasos };
    }
  }
  throw new Error("Se agoto el maximo de pasos sin captura ni escape");
}

// Direccion local [fuera, derecha, arriba] en que mira un pixel.
export function direccionLocal(px, py, ancho, alto, fov, base) {
  const n = direccionPixel(px, py, ancho, alto, fov, base);
  const escalar = (v) => n[0] * v[0] + n[1] * v[1] + n[2] * v[2];
  return [escalar(base.radial), escalar(base.derecha), escalar(base.arriba)];
}
