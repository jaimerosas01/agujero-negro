import { trazarRayo } from "./fisica.js";

const lienzo = document.getElementById("lienzo");
const contexto = lienzo.getContext("2d");
const deslizador = document.getElementById("impacto");
const valorImpacto = document.getElementById("valor-impacto");
const estado = document.getElementById("estado");
const botonOrbita = document.getElementById("orbita");
const RANGO = 15;
const RADIO_FOTONES = 3;
const RADIO_HORIZONTE = 2;
let parametroImpacto = Number(deslizador.value);

function formatear(valor, decimales) {
  return valor.toFixed(decimales).replace(".", ",");
}

function coordenadas(x, y, escala, centro) {
  return [centro + x * escala, centro - y * escala];
}

function dibujarFondo(escala, centro) {
  contexto.clearRect(0, 0, lienzo.width, lienzo.height);
  contexto.strokeStyle = "#1c2638";
  contexto.lineWidth = 1;
  contexto.beginPath();
  for (let posicion = -RANGO; posicion <= RANGO; posicion += 5) {
    const [x, y] = coordenadas(posicion, posicion, escala, centro);
    contexto.moveTo(x, 0);
    contexto.lineTo(x, lienzo.height);
    contexto.moveTo(0, y);
    contexto.lineTo(lienzo.width, y);
  }
  contexto.stroke();

  contexto.strokeStyle = "#526078";
  contexto.beginPath();
  contexto.moveTo(0, centro);
  contexto.lineTo(lienzo.width, centro);
  contexto.moveTo(centro, 0);
  contexto.lineTo(centro, lienzo.height);
  contexto.stroke();
}

function dibujarRayo(puntos, escala, centro) {
  contexto.beginPath();
  contexto.lineWidth = 2.5;
  contexto.lineJoin = "round";
  contexto.strokeStyle = "#ffb454";
  let iniciado = false;

  for (const [phi, u] of puntos) {
    if (u === 0) {
      continue;
    }
    const radio = 1.0 / u;
    const [x, y] = coordenadas(radio * Math.cos(phi), radio * Math.sin(phi), escala, centro);
    if (!iniciado) {
      contexto.moveTo(x, y);
      iniciado = true;
    } else {
      contexto.lineTo(x, y);
    }
  }
  contexto.stroke();
}

function dibujarCirculos(escala, centro) {
  const radios = [
    { radio: RADIO_FOTONES, color: "#a7b3ca", relleno: null, discontinua: [6, 6], ancho: 1.5 },
    { radio: RADIO_HORIZONTE, color: "#a7b3ca", relleno: "#020307", discontinua: [], ancho: 1.5 }
  ];

  for (const { radio, color, relleno, discontinua, ancho } of radios) {
    contexto.beginPath();
    contexto.setLineDash(discontinua);
    contexto.lineWidth = ancho;
    contexto.arc(centro, centro, radio * escala, 0, 2 * Math.PI);
    if (relleno) {
      contexto.fillStyle = relleno;
      contexto.fill();
    }
    contexto.strokeStyle = color;
    contexto.stroke();
  }
  contexto.setLineDash([]);
}

function mostrarRayo() {
  const b = parametroImpacto;
  valorImpacto.value = b === 5.197 ? "5,197" : formatear(b, 2);
  botonOrbita.setAttribute("aria-pressed", String(b === 5.197));

  try {
    const rayo = trazarRayo(0.0, 1.0 / b, 0.01);
    const desviacionGrados = (rayo.phiFinal - Math.PI) * 180 / Math.PI;
    const textoDesviacion = rayo.cae ? "—" : `${formatear(desviacionGrados, 1)}°`;
    const textoRMin = rayo.rMin === null ? "—" : formatear(rayo.rMin, 2);
    const descripcionRayo = rayo.cae
      ? "El rayo cae en el agujero negro"
      : desviacionGrados > 180
        ? "El rayo orbita y escapa"
        : "El rayo se curva y escapa";
    estado.textContent = `${descripcionRayo} · desviación: ${textoDesviacion} · r mínimo: ${textoRMin}`;

    const escala = lienzo.width / (2 * RANGO);
    const centro = lienzo.width / 2;
    dibujarFondo(escala, centro);
    dibujarRayo(rayo.puntos, escala, centro);
    dibujarCirculos(escala, centro);
  } catch (error) {
    estado.textContent = error.message;
  }
}

function ajustarLienzo() {
  const escala = Math.min(window.devicePixelRatio || 1, 2);
  const lado = Math.max(1, Math.round(lienzo.clientWidth * escala));
  if (lienzo.width !== lado || lienzo.height !== lado) {
    lienzo.width = lado;
    lienzo.height = lado;
  }
  mostrarRayo();
}

deslizador.addEventListener("input", () => {
  parametroImpacto = Number(deslizador.value);
  mostrarRayo();
});
botonOrbita.addEventListener("click", () => {
  parametroImpacto = 5.197;
  deslizador.value = "5.20";
  mostrarRayo();
});
window.addEventListener("resize", ajustarLienzo, { passive: true });
ajustarLienzo();
