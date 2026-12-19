// Haz de rayos paralelos que llega desde la izquierda, calculado con fisica.js.
import { trazarRayo } from "./fisica.js";

const SVG = "http://www.w3.org/2000/svg";
const BORDE_X = 14;
const BORDE_Y = 9;
const SEPARACION = 0.75;
const H_MAX = 0.02;

const grupo = document.getElementById("rayos");

function caminoDelRayo(b) {
  const { puntos, cae } = trazarRayo(0, 1 / Math.abs(b), H_MAX);
  const signo = Math.sign(b);
  const tramos = [];
  for (const [phi, u] of puntos) {
    if (u <= 0) {
      continue;
    }
    const x = -Math.cos(phi) / u;
    const y = -signo * Math.sin(phi) / u;
    // El margen evita cortar el trazo antes del borde visible.
    if (Math.abs(x) < 3 * BORDE_X && Math.abs(y) < 3 * BORDE_Y) {
      tramos.push(`${x.toFixed(3)},${y.toFixed(3)}`);
    }
  }
  return { tramos, cae };
}

for (let i = -11; i <= 11; i += 1) {
  if (i === 0) {
    continue;
  }
  const { tramos, cae } = caminoDelRayo(i * SEPARACION);
  const linea = document.createElementNS(SVG, "polyline");
  linea.setAttribute("points", tramos.join(" "));
  linea.setAttribute("class", cae ? "rayo cae" : "rayo escapa");
  grupo.append(linea);
}
