// Textura del gas del disco: ruido suave que se repite sin costuras en las dos
// direcciones. Es decorativa, no sale de simular el gas (fisica/08-volumen.md).
// Columnas: acimut (una vuelta). Filas: radio. R = nubes, G = filamentos.

const OCTAVAS = 6;
const CELDAS_ACIMUT = 6;
const CELDAS_RADIO = 10;

// mulberry32: la misma semilla da siempre la misma textura.
function generadorAzar(semilla) {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function crearRed(columnas, filas, azar) {
  const valores = Float32Array.from({ length: columnas * filas }, azar);
  return (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = x - xi;
    const fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const x0 = ((xi % columnas) + columnas) % columnas;
    const y0 = ((yi % filas) + filas) % filas;
    const x1 = (x0 + 1) % columnas;
    const y1 = (y0 + 1) % filas;
    const a = valores[y0 * columnas + x0];
    const b = valores[y0 * columnas + x1];
    const c = valores[y1 * columnas + x0];
    const d = valores[y1 * columnas + x1];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}

// Estira los valores a 0-255 para aprovechar los 8 bits.
function normalizar(origen, destino, canal) {
  let minimo = Infinity;
  let maximo = -Infinity;
  for (const valor of origen) {
    minimo = Math.min(minimo, valor);
    maximo = Math.max(maximo, valor);
  }
  for (let i = 0; i < origen.length; i += 1) {
    destino[2 * i + canal] = Math.round(255 * (origen[i] - minimo) / (maximo - minimo));
  }
}

export function crearTexturaGas(ancho = 2048, alto = 512, semilla = 7) {
  const azar = generadorAzar(semilla);
  const deforma = crearRed(CELDAS_ACIMUT, CELDAS_RADIO, azar);
  const redes = Array.from({ length: OCTAVAS }, (_, k) =>
    crearRed(CELDAS_ACIMUT << k, CELDAS_RADIO << k, azar));
  const nubes = new Float32Array(ancho * alto);
  const filamentos = new Float32Array(ancho * alto);

  for (let j = 0; j < alto; j += 1) {
    for (let i = 0; i < ancho; i += 1) {
      const x = CELDAS_ACIMUT * i / ancho;
      const y0 = CELDAS_RADIO * j / alto;
      const y = y0 + 0.9 * deforma(x, y0); // ondula los anillos
      let suma = 0;
      let crestas = 0;
      let peso = 0.5;
      for (let k = 0; k < OCTAVAS; k += 1) {
        const valor = redes[k](x * 2 ** k, y * 2 ** k);
        suma += peso * valor;
        crestas += peso * (1 - Math.abs(2 * valor - 1));
        peso *= 0.58;
      }
      nubes[j * ancho + i] = suma;
      filamentos[j * ancho + i] = crestas;
    }
  }

  const datos = new Uint8Array(2 * ancho * alto);
  normalizar(nubes, datos, 0);
  normalizar(filamentos, datos, 1);
  return { ancho, alto, datos };
}
