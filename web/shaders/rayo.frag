#version 300 es
precision highp float;
precision highp int;

// Un rayo de luz por pixel, integrado hacia atras en Schwarzschild.
// Fisica: fisica/04-camara.md (del pixel al cielo), fisica/05-integracion.md,
// fisica/06-disco.md (cruces y brillo) y fisica/07-corrimiento.md (factor g).
// Unidades G = c = M = 1.

uniform vec2 u_resolucion;
uniform float u_camara_r;
uniform float u_camara_inclinacion;
uniform float u_camara_acimut;
uniform float u_fov;
uniform int u_pasos_max;
uniform bool u_ver_cielo;
uniform bool u_ver_rejilla;
uniform bool u_ver_disco;
uniform float u_disco_r_int;
uniform float u_disco_r_ext;
uniform bool u_doppler;
uniform bool u_corrimiento_grav;
uniform float u_temperatura;
uniform float u_exposicion;

out vec4 colorSalida;

const float H_MAX = 0.05;
const float U_CAPTURA = 1.0 / 2.0001;
const float SENO_MINIMO = 1e-4;
const float PI = 3.141592653589793;
const float FLUJO_MAX = 1.14589473e-4;

const int ESCAPA = 0;
const int CAE = 1;
const int SIN_PASOS = 2;
const int DISCO = 3;

// simulador.js sustituye cada linea //@incluir por el contenido del fichero.
//@incluir cielo.glsl
//@incluir color.glsl

// Estado (u, du/dphi); u'' = 3u^2 - u.
vec2 derivadas(vec2 e) {
  return vec2(e.y, 3.0 * e.x * e.x - e.x);
}

vec2 pasoRK4(vec2 e, float h) {
  vec2 k1 = derivadas(e);
  vec2 k2 = derivadas(e + 0.5 * h * k1);
  vec2 k3 = derivadas(e + 0.5 * h * k2);
  vec2 k4 = derivadas(e + h * k3);
  return e + h / 6.0 * (k1 + 2.0 * k2 + 2.0 * k3 + k4);
}

// Mismo algoritmo que fisica/05, sin r minimo ni lista de puntos. phiCruce es el
// primer angulo en que el rayo corta z = 0 (fisica/06, seccion 6.3).
int trazarRayo(float u0, float du0, float phiCruce, out float phiFinal, out float rDisco) {
  rDisco = 0.0;
  vec2 e = vec2(u0, du0);
  float phi = 0.0;
  for (int i = 0; i < u_pasos_max; i++) {
    float h = H_MAX / (1.0 + 5.0 * abs(e.y));
    vec2 n = pasoRK4(e, h);
    if (u_ver_disco && phiCruce <= phi + h) {
      float t = (phiCruce - phi) / h;
      float s = 1.0 - t;
      float uCruce = (1.0 + 2.0 * t) * s * s * e.x + t * s * s * h * e.y
        + t * t * (3.0 - 2.0 * t) * n.x - t * t * s * h * n.y;
      if (uCruce * u_disco_r_ext >= 1.0 && uCruce * u_disco_r_int <= 1.0) {
        phiFinal = phiCruce;
        rDisco = 1.0 / uCruce;
        return DISCO;
      }
      phiCruce += PI;
    }
    if (n.x >= U_CAPTURA) {
      phiFinal = phi + h;
      return CAE;
    }
    if (n.x <= 0.0) {
      phiFinal = phi + h - n.x / n.y;
      return ESCAPA;
    }
    phi += h;
    e = n;
  }
  phiFinal = phi;
  return SIN_PASOS;
}

// Brillo propio del disco, F(r) / F_max (fisica/06, seccion 6.4).
float flujoDisco(float r) {
  const float R3 = 1.7320508075688772;
  const float R6 = 2.449489742783178;
  float s = sqrt(r);
  float corchete = s - R6
    + 0.5 * R3 * log((s + R3) * (R6 - R3) / ((s - R3) * (R6 + R3)));
  return max(corchete, 0.0) / ((r - 3.0) * r * r * s * FLUJO_MAX);
}

// Frecuencia observada entre emitida (fisica/07, secciones 7.2 y 7.3).
float factorG(float r, float giro) {
  float g = 1.0;
  if (u_corrimiento_grav) {
    g *= sqrt((1.0 - 2.0 / r) / (1.0 - 2.0 / u_camara_r));
  }
  if (u_doppler) {
    g *= sqrt((1.0 - 3.0 / r) / (1.0 - 2.0 / r)) / (1.0 + giro / (r * sqrt(r)));
  }
  return g;
}

// Sigue la mirada n desde la camara. Si escapa, d es el punto del cielo que se ve;
// si toca el disco, rDisco y giro dicen donde y con que momento angular.
int mirar(vec3 n, vec3 radial, out vec3 d, out float rDisco, out float giro) {
  d = n;
  rDisco = 0.0;
  giro = 0.0;
  float cosA = -dot(n, radial);
  vec3 p = n + cosA * radial;
  float sinA = length(p);
  if (sinA < SENO_MINIMO) {
    return cosA > 0.0 ? CAE : ESCAPA;
  }
  vec3 e2 = p / sinA;
  float u0 = 1.0 / u_camara_r;
  float du0 = u0 * sqrt(1.0 - 2.0 * u0) * cosA / sinA;
  giro = u_camara_r * sinA / sqrt(1.0 - 2.0 * u0) * (radial.x * e2.y - radial.y * e2.x);
  float phiCruce = atan(-radial.z, e2.z);
  if (phiCruce <= 0.0) {
    phiCruce += PI;
  }
  float phiFinal;
  int fin = trazarRayo(u0, du0, phiCruce, phiFinal, rDisco);
  d = cos(phiFinal) * radial + sin(phiFinal) * e2;
  return fin;
}

void main() {
  float si = sin(u_camara_inclinacion);
  float ci = cos(u_camara_inclinacion);
  float sa = sin(u_camara_acimut);
  float ca = cos(u_camara_acimut);
  vec3 radial = vec3(si * ca, si * sa, ci);
  vec3 derecha = vec3(-sa, ca, 0.0);
  vec3 arriba = vec3(-ci * ca, -ci * sa, si);

  float escala = tan(0.5 * u_fov);
  float x = (2.0 * gl_FragCoord.x / u_resolucion.x - 1.0)
    * (u_resolucion.x / u_resolucion.y) * escala;
  float y = (2.0 * gl_FragCoord.y / u_resolucion.y - 1.0) * escala;
  vec3 n = normalize(-radial + x * derecha + y * arriba);

  vec3 d;
  float rDisco;
  float giro;
  int fin = mirar(n, radial, d, rDisco, giro);
  vec3 color = vec3(0.0);
  if (fin == ESCAPA) {
    color = colorCielo(d, u_ver_cielo, u_ver_rejilla) * u_exposicion;
    if (u_corrimiento_grav) {
      float f = 1.0 - 2.0 / u_camara_r;
      color /= f * f; // g^4 de una camara quieta (fisica/07, seccion 7.6)
    }
  } else if (fin == DISCO) {
    float t = factorG(rDisco, giro) * sqrt(sqrt(flujoDisco(rDisco))); // Tobs / Tmax
    color = colorTemperatura(t * u_temperatura) * t * t * t * t * u_exposicion;
  } else if (fin == SIN_PASOS) {
    color = vec3(1.0, 0.0, 1.0); // fallo visible: no confundir con la sombra
  }
  color = 1.0 - exp(-color); // comprime los brillos altos sin cortarlos
  colorSalida = vec4(pow(max(color, 0.0), vec3(1.0 / 2.2)), 1.0);
}
