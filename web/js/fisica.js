const MAX_PASOS = 200000;

export function derivadas(u, du) {
  return [du, 3.0 * u * u - u];
}

export function pasoRK4(u, du, h) {
  const [k1u, k1du] = derivadas(u, du);
  const [k2u, k2du] = derivadas(u + 0.5 * h * k1u, du + 0.5 * h * k1du);
  const [k3u, k3du] = derivadas(u + 0.5 * h * k2u, du + 0.5 * h * k2du);
  const [k4u, k4du] = derivadas(u + h * k3u, du + h * k3du);

  const uN = u + h * (k1u + 2.0 * k2u + 2.0 * k3u + k4u) / 6.0;
  const duN = du + h * (k1du + 2.0 * k2du + 2.0 * k3du + k4du) / 6.0;
  return [uN, duN];
}

export function trazarRayo(u0, du0, hMax = 0.002) {
  let phi = 0.0;
  let u = u0;
  let du = du0;
  let uMax = u0;
  const puntos = [[0.0, u0]];

  for (let paso = 0; paso < MAX_PASOS; paso += 1) {
    const h = hMax / (1.0 + 5.0 * Math.abs(du));
    const [uN, duN] = pasoRK4(u, du, h);

    if (uN >= 1.0 / 2.0001) {
      const phiFinal = phi + h;
      puntos.push([phiFinal, uN]);
      return { cae: true, phiFinal, rMin: null, puntos };
    }

    if (du > 0.0 && duN <= 0.0) {
      uMax = uN - duN * duN / (2.0 * (3.0 * uN * uN - uN));
    }

    if (uN <= 0.0) {
      const phiFinal = phi + h - uN / duN;
      puntos.push([phiFinal, 0.0]);
      return { cae: false, phiFinal, rMin: 1.0 / uMax, puntos };
    }

    phi += h;
    u = uN;
    du = duN;
    puntos.push([phi, u]);
  }

  throw new Error("Se agoto el maximo de pasos sin captura ni escape");
}

export function desviacion(b) {
  if (b <= 0.0) {
    throw new Error("b debe ser mayor que cero");
  }

  const rayo = trazarRayo(0.0, 1.0 / b);
  if (rayo.cae) {
    return { cae: true, desviacion: null, rMin: null };
  }

  return {
    cae: false,
    desviacion: rayo.phiFinal - Math.PI,
    rMin: rayo.rMin
  };
}

// Estado inicial del rayo que sale de la camara hacia n (fisica/04, seccion 4.4).
export function iniciarRayo(r, n, radial) {
  const cosA = -(n[0] * radial[0] + n[1] * radial[1] + n[2] * radial[2]);
  const p = n.map((componente, i) => componente + cosA * radial[i]);
  const sinA = Math.hypot(...p);
  const u0 = 1.0 / r;

  // Rayo casi radial: el plano no esta definido y no hay nada que integrar.
  if (sinA < 1e-4) {
    return { u0, du0: null, e2: null, cosA, sinA };
  }

  const du0 = u0 * Math.sqrt(1.0 - 2.0 * u0) * cosA / sinA;
  return { u0, du0, e2: p.map((componente) => componente / sinA), cosA, sinA };
}

// Punto del cielo que se ve cuando el rayo escapa en phiFinal.
export function direccionCielo(phiFinal, radial, e2) {
  const c = Math.cos(phiFinal);
  const s = Math.sin(phiFinal);
  return radial.map((componente, i) => c * componente + s * e2[i]);
}
