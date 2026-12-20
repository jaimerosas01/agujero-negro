// Resplandor de camara: efecto de imagen, sin fisica.
// Cadena de 6 niveles con filtro dual de Kawase (bajar con 5 muestras y
// subir con 8), suma de niveles y normalizacion final.

const NIVELES = 6;
const DIVISOR = NIVELES;
const RUTA_SHADER = new URL("../shaders/resplandor.frag", import.meta.url);

const FUENTE_VERTICE = `#version 300 es
void main() {
  vec2 posicion = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(posicion * 2.0 - 1.0, 0.0, 1.0);
}`;

function compilarShader(gl, tipo, fuente) {
  const shader = gl.createShader(tipo);
  if (!shader) {
    throw new Error("No se pudo crear un shader de WebGL2.");
  }
  gl.shaderSource(shader, fuente);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const detalle = gl.getShaderInfoLog(shader) || "sin detalles";
    gl.deleteShader(shader);
    throw new Error(`Error al compilar el shader del resplandor: ${detalle}`);
  }
  return shader;
}

function crearPrograma(gl, fuenteFragmento) {
  const shaderVertice = compilarShader(gl, gl.VERTEX_SHADER, FUENTE_VERTICE);
  let shaderFragmento;
  try {
    shaderFragmento = compilarShader(gl, gl.FRAGMENT_SHADER, fuenteFragmento);
  } catch (error) {
    gl.deleteShader(shaderVertice);
    throw error;
  }

  const programa = gl.createProgram();
  if (!programa) {
    gl.deleteShader(shaderVertice);
    gl.deleteShader(shaderFragmento);
    throw new Error("No se pudo crear el programa WebGL2 del resplandor.");
  }
  gl.attachShader(programa, shaderVertice);
  gl.attachShader(programa, shaderFragmento);
  gl.linkProgram(programa);
  gl.deleteShader(shaderVertice);
  gl.deleteShader(shaderFragmento);

  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
    const detalle = gl.getProgramInfoLog(programa) || "sin detalles";
    gl.deleteProgram(programa);
    throw new Error(`Error al enlazar el programa del resplandor: ${detalle}`);
  }
  return programa;
}

export async function crearResplandor(gl) {
  if (!gl) {
    throw new Error("No hay contexto WebGL2 para el resplandor.");
  }

  const respuesta = await fetch(RUTA_SHADER);
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar ${RUTA_SHADER.href} (HTTP ${respuesta.status}).`);
  }
  const fuenteFragmento = await respuesta.text();
  const programa = crearPrograma(gl, fuenteFragmento);

  const uniformes = {
    entrada: gl.getUniformLocation(programa, "u_entrada"),
    extra: gl.getUniformLocation(programa, "u_extra"),
    tamano: gl.getUniformLocation(programa, "u_tamano"),
    texel: gl.getUniformLocation(programa, "u_texel"),
    modo: gl.getUniformLocation(programa, "u_modo"),
    divisor: gl.getUniformLocation(programa, "u_divisor")
  };

  const extensionFloat = gl.getExtension("EXT_color_buffer_float");
  const extensionHalf = gl.getExtension("EXT_color_buffer_half_float");
  const usarFloat = Boolean(extensionFloat || extensionHalf);
  const formatoInterno = usarFloat ? gl.RGBA16F : gl.RGBA8;
  const tipoInterno = usarFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;

  const vao = gl.createVertexArray();
  if (!vao) {
    gl.deleteProgram(programa);
    throw new Error("No se pudo crear el VAO del resplandor.");
  }

  let estado = null;
  let liberado = false;

  function crearDestino(ancho, alto) {
    const textura = gl.createTexture();
    const framebuffer = gl.createFramebuffer();
    if (!textura || !framebuffer) {
      if (textura) gl.deleteTexture(textura);
      if (framebuffer) gl.deleteFramebuffer(framebuffer);
      throw new Error("No se pudo reservar una textura o un framebuffer del resplandor.");
    }

    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      formatoInterno,
      ancho,
      alto,
      0,
      gl.RGBA,
      tipoInterno,
      null
    );
    gl.bindTexture(gl.TEXTURE_2D, null);

    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      textura,
      0
    );
    const completo = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    if (!completo) {
      gl.deleteFramebuffer(framebuffer);
      gl.deleteTexture(textura);
      throw new Error(`El framebuffer del resplandor de ${ancho} x ${alto} no esta completo.`);
    }
    return { textura, framebuffer, ancho, alto };
  }

  function borrarEstado(actual) {
    if (!actual) {
      return;
    }
    for (const nivel of actual.niveles) {
      gl.deleteFramebuffer(nivel.framebuffer);
      gl.deleteTexture(nivel.textura);
    }
    gl.deleteFramebuffer(actual.salida.framebuffer);
    gl.deleteTexture(actual.salida.textura);
  }

  function asegurarEstado(ancho, alto) {
    if (estado && estado.ancho === ancho && estado.alto === alto) {
      return estado;
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    borrarEstado(estado);
    estado = null;

    const niveles = [];
    let anchoNivel = ancho;
    let altoNivel = alto;
    try {
      for (let i = 0; i < NIVELES; i += 1) {
        anchoNivel = Math.max(1, Math.floor(anchoNivel / 2));
        altoNivel = Math.max(1, Math.floor(altoNivel / 2));
        niveles.push(crearDestino(anchoNivel, altoNivel));
      }
      const salida = crearDestino(niveles[0].ancho, niveles[0].alto);
      estado = { ancho, alto, niveles, salida };
    } catch (error) {
      for (const nivel of niveles) {
        gl.deleteFramebuffer(nivel.framebuffer);
        gl.deleteTexture(nivel.textura);
      }
      throw error;
    }
    return estado;
  }

  function pasada(fuente, anchoFuente, altoFuente, destino, modo, extra = null) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, destino.framebuffer);
    gl.viewport(0, 0, destino.ancho, destino.alto);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fuente);
    if (extra) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, extra);
      gl.activeTexture(gl.TEXTURE0);
    }
    gl.uniform2f(uniformes.tamano, destino.ancho, destino.alto);
    gl.uniform2f(uniformes.texel, 1 / anchoFuente, 1 / altoFuente);
    gl.uniform1i(uniformes.modo, modo);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function dibujar(textura, ancho, alto) {
    if (liberado) {
      throw new Error("El resplandor ya fue liberado.");
    }
    if (!textura || !Number.isInteger(ancho) || !Number.isInteger(alto) || ancho < 1 || alto < 1) {
      throw new Error("Se necesita una textura y un tamano entero positivo.");
    }

    const actual = asegurarEstado(ancho, alto);

    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.SCISSOR_TEST);
    gl.colorMask(true, true, true, true);
    gl.bindVertexArray(vao);
    gl.useProgram(programa);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(uniformes.entrada, 0);
    gl.uniform1i(uniformes.extra, 1);
    gl.uniform1f(uniformes.divisor, DIVISOR);

    for (let i = 0; i < NIVELES; i += 1) {
      const fuente = i === 0 ? textura : actual.niveles[i - 1].textura;
      const anchoFuente = i === 0 ? ancho : actual.niveles[i - 1].ancho;
      const altoFuente = i === 0 ? alto : actual.niveles[i - 1].alto;
      pasada(fuente, anchoFuente, altoFuente, actual.niveles[i], 0);
    }

    gl.enable(gl.BLEND);
    gl.blendEquation(gl.FUNC_ADD);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = NIVELES - 2; i >= 1; i -= 1) {
      const fuente = actual.niveles[i + 1];
      pasada(fuente.textura, fuente.ancho, fuente.alto, actual.niveles[i], 1);
    }
    gl.disable(gl.BLEND);

    const menor = actual.niveles[1];
    const mayor = actual.niveles[0];
    pasada(menor.textura, menor.ancho, menor.alto, actual.salida, 2, mayor.textura);

    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, null);
    return actual.salida.textura;
  }

  function liberar() {
    if (liberado) {
      return;
    }
    liberado = true;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    borrarEstado(estado);
    estado = null;
    gl.deleteProgram(programa);
    gl.deleteVertexArray(vao);
    gl.disable(gl.BLEND);
  }

  return { dibujar, liberar };
}
