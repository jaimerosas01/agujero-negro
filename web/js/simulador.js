import { escribirVista, leerVista } from "./vistas.js";

const lienzo = document.getElementById("lienzo");
const valores = document.getElementById("valores");
const cajaError = document.getElementById("error");
const casillaCielo = document.getElementById("ver-cielo");
const casillaRejilla = document.getElementById("ver-rejilla");
const casillaDisco = document.getElementById("ver-disco");
const casillaDoppler = document.getElementById("efecto-doppler");
const casillaCorrimientoGrav = document.getElementById("efecto-gravitatorio");
const panel = document.getElementById("panel");
const deslizadorInclinacion = document.getElementById("inclinacion");
const salidaInclinacion = document.getElementById("valor-inclinacion");
const deslizadorDistancia = document.getElementById("distancia");
const salidaDistancia = document.getElementById("valor-distancia");
const deslizadorTemperatura = document.getElementById("temperatura");
const salidaTemperatura = document.getElementById("valor-temperatura");
const mensajeEnlace = document.getElementById("mensaje-enlace");

const PASOS_MAX = 400;
const EXPOSICION = 0.8;
const RADIO_MIN = 3;
const RADIO_MAX = 100;
const VALOR_DISTANCIA_MAX = 1000;
const ESCALA_MINIMA = 0.5;
const PASO_ESCALA = 0.125;
const TIEMPO_LENTO_MS = 40;
const ESPERA_RESOLUCION_MS = 200;
const PASO_ANGULAR_TECLADO = 2 * Math.PI / 180;
const PASO_DISTANCIA_TECLADO = 0.05;
const disco = { rInt: 6, rExt: 20, temperatura: 6500 };
const efectos = { doppler: true, corrimientoGrav: true };

const camara = {
  r: 40,
  inclinacion: 80 * Math.PI / 180,
  acimut: 0,
  fov: 60 * Math.PI / 180
};
const punteros = new Map();
let distanciaPellizco = null;
let gl;
let programa;
let uniformes;
let dibujoPendiente = false;
let temporizadorVista;
let escalaResolucion = 1;
let gestoActivo = false;
let ultimoFotogramaGesto = null;
let bucleMedicion = null;
let dibujadoEnFotograma = false;
let temporizadorResolucion;
let fuentesShader = null;
let contextoPerdido = false;

function mostrarError(mensaje) {
  cajaError.textContent = mensaje;
  cajaError.hidden = false;
}

function ocultarError() {
  cajaError.textContent = "";
  cajaError.hidden = true;
}

function limitar(valor, minimo, maximo) {
  return Math.min(maximo, Math.max(minimo, valor));
}

function actualizarValores() {
  const grados = camara.inclinacion * 180 / Math.PI;
  const texto = (valor) => valor.toFixed(1).replace(".", ",");

  deslizadorInclinacion.value = Math.round(grados);
  salidaInclinacion.textContent = `${deslizadorInclinacion.value}°`;
  deslizadorDistancia.value = valorDeDistancia(camara.r);
  deslizadorDistancia.setAttribute("aria-valuenow", camara.r.toFixed(1));
  deslizadorDistancia.setAttribute("aria-valuetext", `${texto(camara.r)} masas`);
  salidaDistancia.textContent = texto(camara.r);
  valores.textContent = `r = ${texto(camara.r)} · inclinación = ${texto(grados)}°`;
}

function actualizarTemperatura() {
  disco.temperatura = Number(deslizadorTemperatura.value);
  salidaTemperatura.textContent = `${new Intl.NumberFormat("es-ES").format(disco.temperatura)} K`;
}

function actualizarEstadoEfectos() {
  casillaDoppler.disabled = !casillaDisco.checked;
}

function valorDeDistancia(radio) {
  const proporcion = Math.log(radio / RADIO_MIN) / Math.log(RADIO_MAX / RADIO_MIN);
  return Math.round(proporcion * VALOR_DISTANCIA_MAX);
}

function distanciaDeValor(valor) {
  const proporcion = Number(valor) / VALOR_DISTANCIA_MAX;
  return RADIO_MIN * Math.exp(proporcion * Math.log(RADIO_MAX / RADIO_MIN));
}

function programarDibujo() {
  if (!dibujoPendiente) {
    dibujoPendiente = true;
    requestAnimationFrame(dibujar);
  }
}

function estadoVista() {
  return {
    r: camara.r,
    inclinacion: camara.inclinacion * 180 / Math.PI,
    acimut: camara.acimut * 180 / Math.PI,
    temperatura: disco.temperatura,
    cielo: casillaCielo.checked,
    rejilla: casillaRejilla.checked,
    disco: casillaDisco.checked,
    doppler: casillaDoppler.checked,
    corrimientoGrav: casillaCorrimientoGrav.checked
  };
}

function programarActualizacionVista() {
  window.clearTimeout(temporizadorVista);
  temporizadorVista = window.setTimeout(() => {
    const fragmento = escribirVista(estadoVista());
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}#${fragmento}`
    );
  }, 300);
}

// Mide el ritmo real de fotogramas, no el de los eventos: mover el dedo
// despacio no significa que el dibujo vaya lento.
function medirFotograma(ahora) {
  const lento = ultimoFotogramaGesto !== null && ahora - ultimoFotogramaGesto > TIEMPO_LENTO_MS;
  if (lento && dibujadoEnFotograma) {
    escalaResolucion = Math.max(ESCALA_MINIMA, escalaResolucion - PASO_ESCALA);
  }
  dibujadoEnFotograma = false;
  ultimoFotogramaGesto = ahora;
  bucleMedicion = requestAnimationFrame(medirFotograma);
}

function empezarGesto() {
  if (!gestoActivo) {
    gestoActivo = true;
    dibujadoEnFotograma = false;
    bucleMedicion = requestAnimationFrame(medirFotograma);
  }
  window.clearTimeout(temporizadorResolucion);
  temporizadorResolucion = window.setTimeout(alTerminarGesto, ESPERA_RESOLUCION_MS);
}

function alTerminarGesto() {
  gestoActivo = false;
  cancelAnimationFrame(bucleMedicion);
  ultimoFotogramaGesto = null;
  escalaResolucion = 1;
  if (!contextoPerdido) {
    programarDibujo();
  }
}

function alCambiarVista(esGesto = false) {
  if (esGesto === true) {
    empezarGesto();
  }
  programarDibujo();
  programarActualizacionVista();
}

function aplicarVista(vista, actualizarUrl = true) {
  camara.r = vista.r;
  camara.inclinacion = vista.inclinacion * Math.PI / 180;
  camara.acimut = vista.acimut * Math.PI / 180;
  deslizadorTemperatura.value = vista.temperatura;
  casillaCielo.checked = vista.cielo;
  casillaRejilla.checked = vista.rejilla;
  casillaDisco.checked = vista.disco;
  casillaDoppler.checked = vista.doppler;
  casillaCorrimientoGrav.checked = vista.corrimientoGrav;
  efectos.doppler = vista.doppler;
  efectos.corrimientoGrav = vista.corrimientoGrav;
  actualizarTemperatura();
  actualizarEstadoEfectos();
  actualizarValores();
  if (actualizarUrl) {
    alCambiarVista();
  } else {
    programarDibujo();
  }
}

function aplicarPreset(radio, inclinacion) {
  camara.r = radio;
  camara.inclinacion = inclinacion * Math.PI / 180;
  actualizarValores();
  alCambiarVista();
}

async function copiarEnlace() {
  const url = new URL(window.location.href);
  url.hash = escribirVista(estadoVista());
  if (!navigator.clipboard?.writeText) {
    mensajeEnlace.textContent = "Este navegador no permite copiar el enlace.";
    return;
  }

  try {
    await navigator.clipboard.writeText(url.href);
    mensajeEnlace.textContent = "Enlace copiado.";
  } catch {
    mensajeEnlace.textContent = "No se pudo copiar el enlace en este navegador.";
  }
}

function dibujar() {
  dibujoPendiente = false;
  if (contextoPerdido || !gl || !programa) {
    return;
  }

  dibujadoEnFotograma = true;
  aplicarTamanoLienzo();
  gl.viewport(0, 0, lienzo.width, lienzo.height);
  gl.useProgram(programa);
  gl.uniform2f(uniformes.resolucion, lienzo.width, lienzo.height);
  gl.uniform1f(uniformes.radio, camara.r);
  gl.uniform1f(uniformes.inclinacion, camara.inclinacion);
  gl.uniform1f(uniformes.acimut, camara.acimut);
  gl.uniform1f(uniformes.fov, camara.fov);
  gl.uniform1i(uniformes.pasosMax, PASOS_MAX);
  gl.uniform1i(uniformes.verCielo, casillaCielo.checked ? 1 : 0);
  gl.uniform1i(uniformes.verRejilla, casillaRejilla.checked ? 1 : 0);
  gl.uniform1f(uniformes.exposicion, EXPOSICION);
  gl.uniform1i(uniformes.verDisco, casillaDisco.checked ? 1 : 0);
  gl.uniform1f(uniformes.discoRInt, disco.rInt);
  gl.uniform1f(uniformes.discoRExt, disco.rExt);
  gl.uniform1f(uniformes.temperatura, disco.temperatura);
  gl.uniform1i(uniformes.doppler, efectos.doppler ? 1 : 0);
  gl.uniform1i(uniformes.corrimientoGrav, efectos.corrimientoGrav ? 1 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function aplicarTamanoLienzo() {
  const escalaBase = Math.min(window.devicePixelRatio || 1, 2);
  const escala = escalaBase * escalaResolucion;
  const ancho = Math.max(1, Math.round(lienzo.clientWidth * escala));
  const alto = Math.max(1, Math.round(lienzo.clientHeight * escala));

  if (lienzo.width !== ancho || lienzo.height !== alto) {
    lienzo.width = ancho;
    lienzo.height = alto;
    return true;
  }
  return false;
}

function ajustarResolucion() {
  if (aplicarTamanoLienzo()) {
    programarDibujo();
  }
}

function compilarShader(tipo, fuente) {
  const shader = gl.createShader(tipo);
  gl.shaderSource(shader, fuente);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const detalle = gl.getShaderInfoLog(shader) || "sin detalles";
    gl.deleteShader(shader);
    throw new Error(`Error al compilar el shader: ${detalle}`);
  }

  return shader;
}

function distanciaEntreDosPunteros() {
  const [primero, segundo] = [...punteros.values()];
  if (!primero || !segundo) {
    return null;
  }

  return Math.hypot(primero.x - segundo.x, primero.y - segundo.y);
}

function alIniciarPuntero(evento) {
  if (evento.pointerType === "mouse" && evento.button !== 0) {
    return;
  }

  lienzo.focus({ preventScroll: true });
  lienzo.setPointerCapture(evento.pointerId);
  punteros.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });
  distanciaPellizco = distanciaEntreDosPunteros();
}

function alMoverPuntero(evento) {
  const anterior = punteros.get(evento.pointerId);
  if (!anterior) {
    return;
  }

  punteros.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });

  if (punteros.size >= 2) {
    const distanciaActual = distanciaEntreDosPunteros();
    if (distanciaPellizco !== null && distanciaActual > 0) {
      camara.r = limitar(camara.r * distanciaPellizco / distanciaActual, RADIO_MIN, RADIO_MAX);
      actualizarValores();
      alCambiarVista(true);
    }
    distanciaPellizco = distanciaActual;
    return;
  }

  camara.acimut = (camara.acimut - (evento.clientX - anterior.x) * 0.005) % (2 * Math.PI);
  camara.inclinacion = limitar(
    camara.inclinacion - (evento.clientY - anterior.y) * 0.005,
    0,
    Math.PI
  );
  actualizarValores();
  alCambiarVista(true);
}

function alTerminarPuntero(evento) {
  punteros.delete(evento.pointerId);
  distanciaPellizco = distanciaEntreDosPunteros();
}

function alUsarRueda(evento) {
  evento.preventDefault();
  camara.r = limitar(camara.r * Math.exp(evento.deltaY * 0.001), RADIO_MIN, RADIO_MAX);
  actualizarValores();
  alCambiarVista(true);
}

function alCambiarDistancia() {
  camara.r = distanciaDeValor(deslizadorDistancia.value);
  actualizarValores();
  alCambiarVista(true);
}

function alCambiarInclinacion() {
  camara.inclinacion = Number(deslizadorInclinacion.value) * Math.PI / 180;
  actualizarValores();
  alCambiarVista(true);
}

function alPulsarTecla(evento) {
  if (evento.ctrlKey || evento.metaKey || evento.altKey) {
    return;
  }

  let cambio = false;

  if (evento.key === "ArrowLeft") {
    camara.acimut = (camara.acimut + PASO_ANGULAR_TECLADO) % (2 * Math.PI);
    cambio = true;
  } else if (evento.key === "ArrowRight") {
    camara.acimut = (camara.acimut - PASO_ANGULAR_TECLADO) % (2 * Math.PI);
    cambio = true;
  } else if (evento.key === "ArrowUp") {
    camara.inclinacion = limitar(
      camara.inclinacion + PASO_ANGULAR_TECLADO,
      0,
      Math.PI
    );
    cambio = true;
  } else if (evento.key === "ArrowDown") {
    camara.inclinacion = limitar(
      camara.inclinacion - PASO_ANGULAR_TECLADO,
      0,
      Math.PI
    );
    cambio = true;
  } else if (evento.key === "+" || evento.key === "=") {
    camara.r = limitar(
      camara.r * (1 - PASO_DISTANCIA_TECLADO),
      RADIO_MIN,
      RADIO_MAX
    );
    cambio = true;
  } else if (evento.key === "-" || evento.key === "_") {
    camara.r = limitar(
      camara.r * (1 + PASO_DISTANCIA_TECLADO),
      RADIO_MIN,
      RADIO_MAX
    );
    cambio = true;
  }

  if (!cambio) {
    return;
  }

  evento.preventDefault();
  actualizarValores();
  alCambiarVista(true);
}

async function cargarTexto(ruta) {
  const respuesta = await fetch(ruta);
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar ${ruta} (HTTP ${respuesta.status}).`);
  }
  return respuesta.text();
}

async function prepararGL() {
  gl = lienzo.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) {
    throw new Error("Este navegador no ofrece WebGL2.");
  }

  if (!fuentesShader) {
    const [fuenteRayo, fuenteCielo, fuenteColor] = await Promise.all([
      cargarTexto("./shaders/rayo.frag"),
      cargarTexto("./shaders/cielo.glsl"),
      cargarTexto("./shaders/color.glsl")
    ]);
    const fuenteFragmento = fuenteRayo
      .replace("//@incluir cielo.glsl", () => fuenteCielo)
      .replace("//@incluir color.glsl", () => fuenteColor);
    const fuenteVertice = `#version 300 es
void main() {
  vec2 posicion = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(posicion * 2.0 - 1.0, 0.0, 1.0);
}`;
    fuentesShader = { vertice: fuenteVertice, fragmento: fuenteFragmento };
  }

  const shaderVertice = compilarShader(gl.VERTEX_SHADER, fuentesShader.vertice);
  const shaderFragmento = compilarShader(gl.FRAGMENT_SHADER, fuentesShader.fragmento);
  const nuevoPrograma = gl.createProgram();
  gl.attachShader(nuevoPrograma, shaderVertice);
  gl.attachShader(nuevoPrograma, shaderFragmento);
  gl.linkProgram(nuevoPrograma);

  if (!gl.getProgramParameter(nuevoPrograma, gl.LINK_STATUS)) {
    const detalle = gl.getProgramInfoLog(nuevoPrograma) || "sin detalles";
    gl.deleteProgram(nuevoPrograma);
    throw new Error(`Error al enlazar los shaders: ${detalle}`);
  }

  gl.deleteShader(shaderVertice);
  gl.deleteShader(shaderFragmento);
  gl.bindVertexArray(gl.createVertexArray());
  programa = nuevoPrograma;
  uniformes = {
    resolucion: gl.getUniformLocation(programa, "u_resolucion"),
    radio: gl.getUniformLocation(programa, "u_camara_r"),
    inclinacion: gl.getUniformLocation(programa, "u_camara_inclinacion"),
    acimut: gl.getUniformLocation(programa, "u_camara_acimut"),
    fov: gl.getUniformLocation(programa, "u_fov"),
    pasosMax: gl.getUniformLocation(programa, "u_pasos_max"),
    verCielo: gl.getUniformLocation(programa, "u_ver_cielo"),
    verRejilla: gl.getUniformLocation(programa, "u_ver_rejilla"),
    exposicion: gl.getUniformLocation(programa, "u_exposicion"),
    verDisco: gl.getUniformLocation(programa, "u_ver_disco"),
    discoRInt: gl.getUniformLocation(programa, "u_disco_r_int"),
    discoRExt: gl.getUniformLocation(programa, "u_disco_r_ext"),
    temperatura: gl.getUniformLocation(programa, "u_temperatura"),
    doppler: gl.getUniformLocation(programa, "u_doppler"),
    corrimientoGrav: gl.getUniformLocation(programa, "u_corrimiento_grav")
  };
}

async function iniciar() {
  panel.open = !window.matchMedia("(max-width: 40rem)").matches;
  await prepararGL();

  lienzo.addEventListener("webglcontextlost", (evento) => {
    evento.preventDefault();
    contextoPerdido = true;
    mostrarError("Se ha perdido el contexto de WebGL; se recuperará cuando el navegador lo permita.");
  });
  lienzo.addEventListener("webglcontextrestored", async () => {
    contextoPerdido = false;
    try {
      await prepararGL();
      ocultarError();
      programarDibujo();
    } catch (error) {
      mostrarError(error.message);
    }
  });

  lienzo.addEventListener("pointerdown", alIniciarPuntero);
  lienzo.addEventListener("pointermove", alMoverPuntero);
  lienzo.addEventListener("pointerup", alTerminarPuntero);
  lienzo.addEventListener("pointercancel", alTerminarPuntero);
  lienzo.addEventListener("keydown", alPulsarTecla);
  lienzo.addEventListener("wheel", alUsarRueda, { passive: false });
  window.addEventListener("resize", ajustarResolucion, { passive: true });
  casillaRejilla.addEventListener("change", alCambiarVista);
  casillaDisco.addEventListener("change", () => {
    actualizarEstadoEfectos();
    alCambiarVista();
  });
  casillaCielo.addEventListener("change", alCambiarVista);
  casillaDoppler.addEventListener("change", () => {
    efectos.doppler = casillaDoppler.checked;
    alCambiarVista();
  });
  casillaCorrimientoGrav.addEventListener("change", () => {
    efectos.corrimientoGrav = casillaCorrimientoGrav.checked;
    alCambiarVista();
  });
  deslizadorInclinacion.addEventListener("input", alCambiarInclinacion);
  deslizadorDistancia.addEventListener("input", alCambiarDistancia);
  deslizadorTemperatura.addEventListener("input", () => {
    actualizarTemperatura();
    alCambiarVista(true);
  });

  document.getElementById("vista-inicial").addEventListener("click", () => aplicarPreset(40, 80));
  document.getElementById("vista-cenital").addEventListener("click", () => aplicarPreset(40, 0));
  document.getElementById("vista-de-canto").addEventListener("click", () => aplicarPreset(40, 90));
  document.getElementById("vista-cerca").addEventListener("click", () => aplicarPreset(3.5, 80));
  document.getElementById("copiar-enlace").addEventListener("click", copiarEnlace);
  window.addEventListener("hashchange", () => aplicarVista(leerVista(window.location.hash)));

  efectos.doppler = casillaDoppler.checked;
  efectos.corrimientoGrav = casillaCorrimientoGrav.checked;
  aplicarVista(leerVista(window.location.hash), false);
  actualizarEstadoEfectos();
  actualizarTemperatura();
  actualizarValores();
  ajustarResolucion();
  programarDibujo();
}

iniciar().catch((error) => mostrarError(error.message));
