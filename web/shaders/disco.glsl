// Gas del disco con grosor: fisica/08-volumen.md y fisica/10-disco-kerr.md.
// Trozo de GLSL para rayo.frag; usa factorG y colorTemperatura.

const float DISCO_H = 0.012;        // semigrosor H / r
const float DISCO_SENO_MAX = 0.036; // el gas acaba en |z| / r = 3 H / r
const float DISCO_OPACIDAD = 2.2;   // profundidad optica por semigrosor H
const float DISCO_PASO = 0.012;     // separacion entre muestras, en unidades de r
const int DISCO_MUESTRAS = 96;      // maximo por rayo
const float GAS_LARGO_RADIAL = 16.0;

uniform sampler2D u_gas;
uniform sampler2D u_brillo; // T / Tmax (tablaTemperatura en kerr.js)
uniform float u_fase;       // vueltas completas de la renovacion de remolinos
uniform float u_periodo;    // lo que dura cada una, en masas
uniform float u_semilla;

float temperaturaGas(float r) {
  float s = sqrt(clamp((r - u_disco_r_int) / (u_disco_r_ext - u_disco_r_int), 0.0, 1.0));
  float n = float(textureSize(u_brillo, 0).x);
  return textureLod(u_brillo, vec2((s * (n - 1.0) + 0.5) / n, 0.5), 0.0).r;
}

// Cerca del agujero los remolinos se hacen pequenos en proporcion al radio.
float coordenadaRadial(float r) {
  return (r < 6.0 ? 6.0 + 6.0 * log(r / 6.0) : r) / GAS_LARGO_RADIAL;
}

// Una capa de remolinos arrastrada por el giro Omega = 1 / (r^(3/2) + a) durante `edad`.
vec2 capaGas(float r, float acimut, float altura, float edad, float ciclo, float nivel) {
  float giroGas = acimut / (2.0 * PI) - edad / (r * sqrt(r) + u_giro) / (2.0 * PI);
  vec2 azar = fract(vec2(0.754877666, 0.569840291) * ciclo);
  vec2 p = vec2(giroGas, coordenadaRadial(r) + 0.012 * altura) + azar;
  vec2 grueso = textureLod(u_gas, p, nivel).rg;
  vec2 fino = textureLod(u_gas, p * vec2(5.0, 4.0) + 0.37, nivel + 2.2).rg;
  return grueso + 0.35 * (fino - 0.5);
}

// El giro diferencial enrollaria los remolinos sin fin: se funden dos capas
// desfasadas medio periodo, y cada una se renueva cuando no se ve.
vec2 remolinos(float r, float acimut, float altura, float nivel) {
  float f = u_fase;
  float fa = fract(f);
  float fb = fract(f + 0.5);
  float pa = 1.0 - abs(2.0 * fa - 1.0);
  vec2 a = capaGas(r, acimut, altura, (fa + 0.25) * u_periodo, floor(f), nivel);
  vec2 b = capaGas(r, acimut, altura, (fb + 0.25) * u_periodo, floor(f + 0.5) + 0.5, nivel);
  // Dividir entre la norma mantiene el contraste durante el fundido.
  float pb = 1.0 - pa;
  return 0.5 + ((a - 0.5) * pa + (b - 0.5) * pb) / sqrt(pa * pa + pb * pb);
}

// Suma a `luz` lo que emite y tapa un tramo de longitud dl. posicion en masas.
void muestraGas(vec3 posicion, float r, float dl, float xi, float pixel,
    inout vec3 luz, inout float transmitancia) {
  if (r <= u_disco_r_int || r >= u_disco_r_ext) {
    return;
  }
  float altura = posicion.z / (DISCO_H * r);
  float acimut = atan(posicion.y, posicion.x);
  float nivel = max(0.0, log2(pixel / (0.034 * min(1.0, r / 6.0))));
  vec2 gas = remolinos(r, acimut, altura, nivel);
  float nube = smoothstep(0.22, 0.78, gas.r);
  float hilo = smoothstep(0.30, 0.85, gas.g);

  // Las nubes densas suben mas: dan relieve a la superficie.
  float techo = 0.45 + 1.1 * nube;
  float densidad = exp(-0.5 * altura * altura / (techo * techo)) * (0.12 + 1.6 * nube * nube + 0.35 * hilo);
  float borde = (r - 6.0) / (u_disco_r_ext - 6.0);
  densidad *= smoothstep(1.0, 1.14, r / u_disco_r_int)
    * pow(1.0 - smoothstep(0.15, 0.95, borde + 0.3 * (0.5 - nube)), 1.6);
  if (densidad < 1e-3) {
    return;
  }

  float dtau = DISCO_OPACIDAD * densidad * dl / (DISCO_H * r);
  float absorbido = 1.0 - exp(-dtau);
  // Temperatura del modelo de Page y Thorne con las variaciones de los remolinos.
  float variacion = 0.56 + 0.36 * nube + 0.34 * hilo - 0.05 * altura * altura;
  float t = factorG(r, xi) * temperaturaGas(r) * max(variacion, 0.3);
  luz += transmitancia * absorbido * colorTemperatura(t * u_temperatura) * t * t * t * t;
  transmitancia *= 1.0 - absorbido;
}
