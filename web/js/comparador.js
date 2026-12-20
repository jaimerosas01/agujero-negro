import { iniciarRayo, trazarRayo, direccionCielo } from "./fisica.js";
import { direccionLocal, trazarRayoKerr } from "./kerr.js";
import { baseCamara, direccionPixel } from "./camara.js";

const ANCHO = 64;
const ALTO = 64;
const PASOS_MAX = 400;
const H_MAX_KERR = 0.01;
const TOLERANCIA_P99 = 1e-4;
const TOLERANCIA_P99_GIRO = 2e-4;
const TOLERANCIA_MAXIMA = 1e-2;
// Hay dos pixeles que rozan la sombra y amplifican 1,3e5 veces el redondeo de float32 (~1e-7).
const TOLERANCIA_MAXIMA_GIRO = 5e-2;
const VISTAS = [
  { r: 30, inclinacion: 1.4, acimut: 0, fov: 1.05, giro: 0 },
  { r: 6, inclinacion: 0.3, acimut: 2, fov: 1.8, giro: 0 },
  { r: 100, inclinacion: 1.57, acimut: 4, fov: 1.05, giro: 0 },
  { r: 3.5, inclinacion: 2.5, acimut: 1, fov: 2.8, giro: 0 },
  { r: 30, inclinacion: 1.4, acimut: 0, fov: 1.05, giro: 0.9 },
  { r: 6, inclinacion: 0.3, acimut: 2, fov: 1.8, giro: 0.5 },
  { r: 40, inclinacion: 1.57, acimut: 4, fov: 1.05, giro: 0.99 },
  { r: 3.5, inclinacion: 2.5, acimut: 1, fov: 2.8, giro: 0.95 }
];

const lienzo = document.getElementById("lienzo");
const estado = document.getElementById("estado");
const cajaError = document.getElementById("error");
const cuerpoResultados = document.getElementById("resultados");
const gl = lienzo.getContext("webgl2", { antialias: false, alpha: false });

function mostrarError(mensaje) {
  cajaError.textContent = mensaje;
  cajaError.hidden = false;
  estado.textContent = "No se pudo ejecutar el comparador.";
  estado.className = "fallo";
}

function exigir(condicion, mensaje) {
  if (!condicion) {
    throw new Error(mensaje);
  }
}

async function cargarTexto(ruta) {
  const respuesta = await fetch(ruta);
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar ${ruta} (HTTP ${respuesta.status}).`);
  }
  return respuesta.text();
}

function prepararShaderFragmento(fuente, fuenteColor, fuenteDisco, fuenteKerr) {
  const marcador = "//@incluir cielo.glsl";
  exigir(
    fuente.split(marcador).length === 2,
    `No se encontro exactamente una inclusion de ${marcador}.`
  );
  const stubCielo = "vec3 colorCielo(vec3 d, bool verEstrellas, bool verRejilla) { return vec3(0.0); }";
  const marcadorColor = "//@incluir color.glsl";
  exigir(
    fuente.split(marcadorColor).length === 2,
    `No se encontro exactamente una inclusion de ${marcadorColor}.`
  );
  const marcadorDisco = "//@incluir disco.glsl";
  exigir(
    fuente.split(marcadorDisco).length === 2,
    `No se encontro exactamente una inclusion de ${marcadorDisco}.`
  );
  const marcadorKerr = "//@incluir kerr.glsl";
  exigir(
    fuente.split(marcadorKerr).length === 2,
    `No se encontro exactamente una inclusion de ${marcadorKerr}.`
  );
  let preparada = fuente
    .replace(marcador, stubCielo)
    .replace(marcadorColor, () => fuenteColor)
    .replace(marcadorDisco, () => fuenteDisco)
    .replace(marcadorKerr, () => fuenteKerr);

  const salidaFinal = /^  colorSalida = vec4\(clamp\(color, 0\.0, 1000\.0\), 1\.0\);$/gm;
  const coincidencias = [...preparada.matchAll(salidaFinal)];
  exigir(coincidencias.length === 1, "No se encontro la linea final de colorSalida esperada.");
  preparada = preparada.replace(salidaFinal, "  colorSalida = vec4(d, float(fin));");
  return preparada;
}

function compilarShader(tipo, fuente) {
  const shader = gl.createShader(tipo);
  exigir(shader, "No se pudo crear un shader WebGL2.");
  gl.shaderSource(shader, fuente);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const detalle = gl.getShaderInfoLog(shader) || "sin detalles";
    gl.deleteShader(shader);
    throw new Error(`Error al compilar el shader: ${detalle}`);
  }
  return shader;
}

function crearPrograma(fuenteFragmento) {
  const fuenteVertice = `#version 300 es
void main() {
  vec2 posicion = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(posicion * 2.0 - 1.0, 0.0, 1.0);
}`;
  const shaderVertice = compilarShader(gl.VERTEX_SHADER, fuenteVertice);
  const shaderFragmento = compilarShader(gl.FRAGMENT_SHADER, fuenteFragmento);
  const programa = gl.createProgram();
  exigir(programa, "No se pudo crear el programa WebGL2.");
  gl.attachShader(programa, shaderVertice);
  gl.attachShader(programa, shaderFragmento);
  gl.linkProgram(programa);
  gl.deleteShader(shaderVertice);
  gl.deleteShader(shaderFragmento);

  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
    throw new Error(`Error al enlazar los shaders: ${gl.getProgramInfoLog(programa) || "sin detalles"}`);
  }
  return programa;
}

function crearDestinoGPU() {
  const textura = gl.createTexture();
  const framebuffer = gl.createFramebuffer();
  exigir(textura && framebuffer, "No se pudo reservar la textura o el framebuffer.");
  gl.bindTexture(gl.TEXTURE_2D, textura);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, ANCHO, ALTO, 0, gl.RGBA, gl.FLOAT, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, textura, 0);
  // Si siguiera conectada, u_gas leeria la misma textura en la que se dibuja.
  gl.bindTexture(gl.TEXTURE_2D, null);
  exigir(
    gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE,
    "El framebuffer RGBA32F no esta completo."
  );
  return { textura, framebuffer };
}

function renderizarGPU(programa, framebuffer, vista) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.viewport(0, 0, ANCHO, ALTO);
  gl.useProgram(programa);
  gl.uniform2f(gl.getUniformLocation(programa, "u_resolucion"), ANCHO, ALTO);
  gl.uniform1f(gl.getUniformLocation(programa, "u_camara_r"), vista.r);
  gl.uniform1f(gl.getUniformLocation(programa, "u_camara_inclinacion"), vista.inclinacion);
  gl.uniform1f(gl.getUniformLocation(programa, "u_camara_acimut"), vista.acimut);
  gl.uniform1f(gl.getUniformLocation(programa, "u_fov"), vista.fov);
  gl.uniform1f(gl.getUniformLocation(programa, "u_giro"), vista.giro);
  gl.uniform1i(gl.getUniformLocation(programa, "u_pasos_max"), PASOS_MAX);
  gl.uniform1i(gl.getUniformLocation(programa, "u_ver_disco"), 0);
  gl.bindVertexArray(gl.createVertexArray());
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  const pixels = new Float32Array(ANCHO * ALTO * 4);
  gl.readPixels(0, 0, ANCHO, ALTO, gl.RGBA, gl.FLOAT, pixels);
  exigir(gl.getError() === gl.NO_ERROR, "WebGL2 informo un error al renderizar o leer RGBA32F.");
  return pixels;
}

function girarZ(direccion, angulo) {
  const c = Math.cos(angulo);
  const s = Math.sin(angulo);
  return [
    direccion[0] * c - direccion[1] * s,
    direccion[0] * s + direccion[1] * c,
    direccion[2]
  ];
}

function calcularCPU(vista) {
  const base = baseCamara(vista.inclinacion, vista.acimut);
  const pixeles = new Array(ANCHO * ALTO);

  for (let y = 0; y < ALTO; y += 1) {
    for (let x = 0; x < ANCHO; x += 1) {
      let resultado;

      if (vista.giro > 0) {
        const local = direccionLocal(x + 0.5, y + 0.5, ANCHO, ALTO, vista.fov, base);
        try {
          const rayo = trazarRayoKerr(
            vista.giro,
            vista.r,
            vista.inclinacion,
            local,
            H_MAX_KERR
          );
          resultado = {
            cae: rayo.cae,
            d: rayo.cae ? null : girarZ(rayo.d, vista.acimut),
            sinPasos: false
          };
        } catch (error) {
          if (!(error instanceof Error) || error.message !== "Se agoto el maximo de pasos sin captura ni escape") {
            throw error;
          }
          resultado = { cae: false, d: [0, 0, 0], sinPasos: true };
        }
      } else {
        const n = direccionPixel(x + 0.5, y + 0.5, ANCHO, ALTO, vista.fov, base);
        const inicial = iniciarRayo(vista.r, n, base.radial);

        if (inicial.du0 === null) {
          resultado = {
            cae: inicial.cosA > 0,
            d: n,
            sinPasos: false
          };
        } else {
          try {
            const rayo = trazarRayo(inicial.u0, inicial.du0);
            resultado = {
              cae: rayo.cae,
              d: direccionCielo(rayo.phiFinal, base.radial, inicial.e2),
              sinPasos: false
            };
          } catch (error) {
            if (!(error instanceof Error) || error.message !== "Se agoto el maximo de pasos sin captura ni escape") {
              throw error;
            }
            resultado = { cae: false, d: [0, 0, 0], sinPasos: true };
          }
        }
      }
      pixeles[y * ANCHO + x] = resultado;
    }
  }
  return pixeles;
}

function medir(vista, cpu, gpu) {
  const distancias = [];
  let capturasDistintas = 0;
  let pixelesSinPasos = 0;

  for (let indice = 0; indice < cpu.length; indice += 1) {
    const resultadoCPU = cpu[indice];
    const inicioGPU = indice * 4;
    const estadoGPU = Math.round(gpu[inicioGPU + 3]);
    const sinPasosGPU = estadoGPU === 2;
    const sinPasosCPU = resultadoCPU.sinPasos;
    if (sinPasosCPU || sinPasosGPU) {
      pixelesSinPasos += 1;
      continue;
    }

    const caeGPU = estadoGPU === 1;
    if (resultadoCPU.cae !== caeGPU) {
      capturasDistintas += 1;
    }
    // Un rayo capturado no llega al cielo: su direccion final depende del ultimo paso.
    if (resultadoCPU.cae || caeGPU) {
      continue;
    }

    const dx = resultadoCPU.d[0] - gpu[inicioGPU];
    const dy = resultadoCPU.d[1] - gpu[inicioGPU + 1];
    const dz = resultadoCPU.d[2] - gpu[inicioGPU + 2];
    distancias.push(Math.hypot(dx, dy, dz));
  }

  distancias.sort((a, b) => a - b);
  const p99 = distancias.length === 0
    ? Infinity
    : distancias[Math.ceil(distancias.length * 0.99) - 1];
  const maxima = distancias.length === 0 ? Infinity : distancias[distancias.length - 1];
  const toleranciaP99 = vista.giro > 0 ? TOLERANCIA_P99_GIRO : TOLERANCIA_P99;
  const toleranciaMaxima = vista.giro > 0 ? TOLERANCIA_MAXIMA_GIRO : TOLERANCIA_MAXIMA;
  const dentroDeTolerancia = distancias.filter((distancia) => distancia < toleranciaP99).length;
  const porcentaje = distancias.length === 0 ? 0 : dentroDeTolerancia / distancias.length * 100;
  const aprobado = capturasDistintas <= 2
    && pixelesSinPasos === 0
    && porcentaje >= 99
    && maxima < toleranciaMaxima;

  return {
    vista,
    capturasDistintas,
    pixelesSinPasos,
    porcentaje,
    toleranciaP99,
    p99,
    maxima,
    aprobado
  };
}

function formatoNumero(valor) {
  return Number.isFinite(valor) ? valor.toExponential(3).replace(".", ",") : "—";
}

function agregarFila(resultado) {
  const fila = document.createElement("tr");
  const tolerancia = resultado.toleranciaP99.toExponential(0).replace("+", "").replace(".", ",");
  const valores = [
    `(${resultado.vista.r}; ${resultado.vista.inclinacion}; ${resultado.vista.acimut}; ${resultado.vista.fov})`,
    String(resultado.vista.giro).replace(".", ","),
    `${resultado.capturasDistintas} / 4096`,
    `${resultado.pixelesSinPasos} / 4096`,
    `${resultado.porcentaje.toFixed(2).replace(".", ",")} % (< ${tolerancia})`,
    formatoNumero(resultado.p99),
    formatoNumero(resultado.maxima),
    resultado.aprobado ? "APROBADO" : "NO APROBADO"
  ];

  for (const valor of valores) {
    const celda = document.createElement("td");
    celda.textContent = valor;
    fila.append(celda);
  }
  fila.lastElementChild.className = resultado.aprobado ? "correcto" : "fallo";
  cuerpoResultados.append(fila);
}

async function iniciar() {
  exigir(gl, "Este navegador no ofrece WebGL2.");
  exigir(gl.getExtension("EXT_color_buffer_float"), "Falta la extension EXT_color_buffer_float.");
  const [fuenteRayo, fuenteColor, fuenteDisco, fuenteKerr] = await Promise.all([
    cargarTexto("../shaders/rayo.frag"),
    cargarTexto("../shaders/color.glsl"),
    cargarTexto("../shaders/disco.glsl"),
    cargarTexto("../shaders/kerr.glsl")
  ]);
  const fuenteFragmento = prepararShaderFragmento(fuenteRayo, fuenteColor, fuenteDisco, fuenteKerr);
  const programa = crearPrograma(fuenteFragmento);
  const { textura, framebuffer } = crearDestinoGPU();
  const resultados = [];

  for (const vista of VISTAS) {
    estado.textContent = `Calculando vista ${resultados.length + 1} de ${VISTAS.length}…`;
    await new Promise((resolver) => requestAnimationFrame(resolver));
    const gpu = renderizarGPU(programa, framebuffer, vista);
    const cpu = calcularCPU(vista);
    const resultado = medir(vista, cpu, gpu);
    resultados.push(resultado);
    agregarFila(resultado);
  }

  gl.deleteTexture(textura);
  gl.deleteFramebuffer(framebuffer);
  gl.deleteProgram(programa);
  const aprobadas = resultados.filter((resultado) => resultado.aprobado).length;
  estado.textContent = `${aprobadas} de ${resultados.length} vistas cumplen todas las tolerancias.`;
  estado.className = aprobadas === resultados.length ? "correcto" : "fallo";
}

iniciar().catch((error) => mostrarError(error.message));
