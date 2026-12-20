const VISTA_INICIAL = Object.freeze({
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

function limitar(valor, minimo, maximo) {
  return Math.min(maximo, Math.max(minimo, valor));
}

function normalizarAcimut(valor) {
  return (valor % 360 + 360) % 360;
}

function numeroEnRango(valor, inicial, minimo, maximo) {
  if (valor === null || String(valor).trim() === "") {
    return inicial;
  }

  const numero = Number(valor);
  return Number.isFinite(numero) ? limitar(numero, minimo, maximo) : inicial;
}

function leerCasilla(parametros, nombre, inicial) {
  const valor = parametros.get(nombre);
  if (valor === null) {
    return inicial;
  }

  if (["1", "true"].includes(valor.toLowerCase())) {
    return true;
  }
  if (["0", "false"].includes(valor.toLowerCase())) {
    return false;
  }
  return inicial;
}

function normalizarEstado(estado = {}) {
  const acimut = numeroEnRango(estado.acimut, VISTA_INICIAL.acimut, -Infinity, Infinity);
  return {
    r: numeroEnRango(estado.r, VISTA_INICIAL.r, 3, 100),
    inclinacion: numeroEnRango(estado.inclinacion, VISTA_INICIAL.inclinacion, 0, 180),
    acimut: Number.isFinite(acimut) ? normalizarAcimut(acimut) : VISTA_INICIAL.acimut,
    giro: numeroEnRango(estado.giro, VISTA_INICIAL.giro, 0, 0.99),
    temperatura: numeroEnRango(estado.temperatura, VISTA_INICIAL.temperatura, 2000, 20000),
    cielo: typeof estado.cielo === "boolean" ? estado.cielo : VISTA_INICIAL.cielo,
    rejilla: typeof estado.rejilla === "boolean" ? estado.rejilla : VISTA_INICIAL.rejilla,
    disco: typeof estado.disco === "boolean" ? estado.disco : VISTA_INICIAL.disco,
    doppler: typeof estado.doppler === "boolean" ? estado.doppler : VISTA_INICIAL.doppler,
    corrimientoGrav: typeof estado.corrimientoGrav === "boolean"
      ? estado.corrimientoGrav
      : VISTA_INICIAL.corrimientoGrav,
    movimiento: typeof estado.movimiento === "boolean" ? estado.movimiento : null
  };
}

export function escribirVista(estado) {
  const vista = normalizarEstado(estado);
  const parametros = new URLSearchParams();
  for (const nombre of ["r", "inclinacion", "acimut", "temperatura"]) {
    parametros.set(nombre, String(Number(vista[nombre].toFixed(2))));
  }
  parametros.set("giro", vista.giro.toFixed(2));
  for (const nombre of ["cielo", "rejilla", "disco", "doppler", "corrimientoGrav"]) {
    parametros.set(nombre, vista[nombre] ? "1" : "0");
  }
  if (vista.movimiento !== null) {
    parametros.set("movimiento", vista.movimiento ? "1" : "0");
  }
  return parametros.toString();
}

export function leerVista(texto) {
  const parametros = new URLSearchParams(String(texto ?? "").replace(/^#/, ""));
  const acimut = numeroEnRango(parametros.get("acimut"), VISTA_INICIAL.acimut, -Infinity, Infinity);
  return {
    r: numeroEnRango(parametros.get("r"), VISTA_INICIAL.r, 3, 100),
    inclinacion: numeroEnRango(parametros.get("inclinacion"), VISTA_INICIAL.inclinacion, 0, 180),
    acimut: Number.isFinite(acimut) ? normalizarAcimut(acimut) : VISTA_INICIAL.acimut,
    giro: numeroEnRango(parametros.get("giro"), VISTA_INICIAL.giro, 0, 0.99),
    temperatura: numeroEnRango(parametros.get("temperatura"), VISTA_INICIAL.temperatura, 2000, 20000),
    cielo: leerCasilla(parametros, "cielo", VISTA_INICIAL.cielo),
    rejilla: leerCasilla(parametros, "rejilla", VISTA_INICIAL.rejilla),
    disco: leerCasilla(parametros, "disco", VISTA_INICIAL.disco),
    doppler: leerCasilla(parametros, "doppler", VISTA_INICIAL.doppler),
    corrimientoGrav: leerCasilla(parametros, "corrimientoGrav", VISTA_INICIAL.corrimientoGrav),
    movimiento: parametros.has("movimiento")
      ? leerCasilla(parametros, "movimiento", null)
      : null
  };
}
