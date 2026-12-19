const lienzo = document.getElementById("lienzo");
const valores = document.getElementById("valores");
const cajaError = document.getElementById("error");
const casillaCielo = document.getElementById("ver-cielo");
const casillaRejilla = document.getElementById("ver-rejilla");
const casillaDisco = document.getElementById("ver-disco");

const PASOS_MAX = 400;
const EXPOSICION = 0.8;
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

function mostrarError(mensaje) {
  cajaError.textContent = mensaje;
  cajaError.hidden = false;
}

function limitar(valor, minimo, maximo) {
  return Math.min(maximo, Math.max(minimo, valor));
}

function actualizarValores() {
  const grados = camara.inclinacion * 180 / Math.PI;
  const texto = (valor) => valor.toFixed(1).replace(".", ",");
  valores.textContent = `r = ${texto(camara.r)} · inclinación = ${texto(grados)}°`;
}

function programarDibujo() {
  if (!dibujoPendiente) {
    dibujoPendiente = true;
    requestAnimationFrame(dibujar);
  }
}

function dibujar() {
  dibujoPendiente = false;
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

function ajustarResolucion() {
  const escala = Math.min(window.devicePixelRatio || 1, 2);
  const ancho = Math.max(1, Math.round(lienzo.clientWidth * escala));
  const alto = Math.max(1, Math.round(lienzo.clientHeight * escala));

  if (lienzo.width !== ancho || lienzo.height !== alto) {
    lienzo.width = ancho;
    lienzo.height = alto;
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
      camara.r = limitar(camara.r * distanciaPellizco / distanciaActual, 3, 100);
      actualizarValores();
      programarDibujo();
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
  programarDibujo();
}

function alTerminarPuntero(evento) {
  punteros.delete(evento.pointerId);
  distanciaPellizco = distanciaEntreDosPunteros();
}

function alUsarRueda(evento) {
  evento.preventDefault();
  camara.r = limitar(camara.r * Math.exp(evento.deltaY * 0.001), 3, 100);
  actualizarValores();
  programarDibujo();
}

async function cargarTexto(ruta) {
  const respuesta = await fetch(ruta);
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar ${ruta} (HTTP ${respuesta.status}).`);
  }
  return respuesta.text();
}

async function iniciar() {
  gl = lienzo.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) {
    throw new Error("Este navegador no ofrece WebGL2.");
  }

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

  const shaderVertice = compilarShader(gl.VERTEX_SHADER, fuenteVertice);
  const shaderFragmento = compilarShader(gl.FRAGMENT_SHADER, fuenteFragmento);
  programa = gl.createProgram();
  gl.attachShader(programa, shaderVertice);
  gl.attachShader(programa, shaderFragmento);
  gl.linkProgram(programa);

  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
    throw new Error(`Error al enlazar los shaders: ${gl.getProgramInfoLog(programa) || "sin detalles"}`);
  }

  gl.deleteShader(shaderVertice);
  gl.deleteShader(shaderFragmento);
  gl.bindVertexArray(gl.createVertexArray());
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

  lienzo.addEventListener("pointerdown", alIniciarPuntero);
  lienzo.addEventListener("pointermove", alMoverPuntero);
  lienzo.addEventListener("pointerup", alTerminarPuntero);
  lienzo.addEventListener("pointercancel", alTerminarPuntero);
  lienzo.addEventListener("wheel", alUsarRueda, { passive: false });
  window.addEventListener("resize", ajustarResolucion, { passive: true });
  casillaCielo.addEventListener("change", programarDibujo);
  casillaRejilla.addEventListener("change", programarDibujo);
  casillaDisco.addEventListener("change", programarDibujo);

  actualizarValores();
  ajustarResolucion();
  programarDibujo();
}

iniciar().catch((error) => mostrarError(error.message));
