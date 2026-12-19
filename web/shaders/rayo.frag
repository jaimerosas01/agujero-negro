#version 300 es
precision highp float;
precision highp int;

// Un rayo de luz por pixel, integrado hacia atras en Schwarzschild.
// Fisica: fisica/04-camara.md (del pixel al cielo) y fisica/05-integracion.md.
// Unidades G = c = M = 1.

uniform vec2 u_resolucion;
uniform float u_camara_r;
uniform float u_camara_inclinacion;
uniform float u_camara_acimut;
uniform float u_fov;
uniform int u_pasos_max;
uniform bool u_ver_cielo;
uniform bool u_ver_rejilla;
uniform float u_exposicion;

out vec4 colorSalida;

const float H_MAX = 0.05;
const float U_CAPTURA = 1.0 / 2.0001;
const float SENO_MINIMO = 1e-4;

const int ESCAPA = 0;
const int CAE = 1;
const int SIN_PASOS = 2;

// simulador.js sustituye la linea siguiente por el contenido de cielo.glsl.
//@incluir cielo.glsl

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

// Mismo algoritmo que fisica/05, sin r minimo ni lista de puntos.
int trazarRayo(float u0, float du0, out float phiFinal) {
  vec2 e = vec2(u0, du0);
  float phi = 0.0;
  for (int i = 0; i < u_pasos_max; i++) {
    float h = H_MAX / (1.0 + 5.0 * abs(e.y));
    vec2 n = pasoRK4(e, h);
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

// Sigue la mirada n desde la camara. Si escapa, d es el punto del cielo que se ve.
int mirar(vec3 n, vec3 radial, out vec3 d) {
  d = n;
  float cosA = -dot(n, radial);
  vec3 p = n + cosA * radial;
  float sinA = length(p);
  if (sinA < SENO_MINIMO) {
    return cosA > 0.0 ? CAE : ESCAPA;
  }
  vec3 e2 = p / sinA;
  float u0 = 1.0 / u_camara_r;
  float du0 = u0 * sqrt(1.0 - 2.0 * u0) * cosA / sinA;
  float phiFinal;
  int fin = trazarRayo(u0, du0, phiFinal);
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
  int fin = mirar(n, radial, d);
  vec3 color = vec3(0.0);
  if (fin == ESCAPA) {
    color = colorCielo(d, u_ver_cielo, u_ver_rejilla) * u_exposicion;
  } else if (fin == SIN_PASOS) {
    color = vec3(1.0, 0.0, 1.0); // fallo visible: no confundir con la sombra
  }
  colorSalida = vec4(pow(max(color, 0.0), vec3(1.0 / 2.2)), 1.0);
}
