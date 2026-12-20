#version 300 es
precision highp float;
precision highp int;

// Un rayo de luz por pixel, integrado hacia atras en el tiempo. Sin giro, cada rayo va
// en un plano (Schwarzschild, aqui); con giro se sigue en 3D (Kerr, kerr.glsl).
// Fisica: fisica/04-camara.md (del pixel al cielo), fisica/05-integracion.md,
// fisica/06-disco.md (cruces y brillo), fisica/07-corrimiento.md (factor g) y
// fisica/08-volumen.md (gas con grosor).
// La salida es luz lineal sin comprimir; la pantalla la prepara final.frag.
// Unidades G = c = M = 1.

uniform vec2 u_resolucion;
uniform vec2 u_desvio; // dentro del pixel, para suavizar bordes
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
uniform float u_giro;

out vec4 colorSalida;

const float H_MAX = 0.05;
const float U_CAPTURA = 1.0 / 2.0001;
const float SENO_MINIMO = 1e-4;
const float PI = 3.141592653589793;

const int ESCAPA = 0;
const int CAE = 1;
const int SIN_PASOS = 2;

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

// Frecuencia observada entre emitida (fisica/07 y fisica/10, seccion 10.2).
// xi es el momento angular del foton entre su energia.
float factorG(float r, float xi) {
  float a2 = u_giro * u_giro;
  float raiz3 = r * sqrt(r);
  float delta = r * r - 2.0 * r + a2;
  float area = (r * r + a2) * (r * r + a2) - a2 * delta;
  float c = cos(u_camara_inclinacion);
  float camara = sqrt(1.0 - 2.0 * u_camara_r / (u_camara_r * u_camara_r + a2 * c * c));
  float lapso = r * sqrt(delta / area);
  float g = 1.0;
  if (u_corrimiento_grav) {
    g *= lapso / camara;
  }
  if (u_doppler) {
    g *= sqrt(1.0 - 3.0 / r + 2.0 * u_giro / raiz3)
      / (lapso * (1.0 + u_giro / raiz3) * (1.0 - xi / (raiz3 + u_giro)));
  }
  return g;
}

//@incluir disco.glsl

float azarPixel() {
  return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))
    + 0.618033989 * u_semilla);
}

//@incluir kerr.glsl

// Recorre el gas entre los angulos desde y hasta, dentro del paso [phi, phi + h].
void recorrerGas(vec2 e, vec2 n, float h, float phi, float desde, float hasta,
    vec3 e1, vec3 e2, float invB2, float xi, float azar,
    inout int muestras, inout vec3 luz, inout float transmitancia) {
  float t = (desde - phi) / h;
  float fin = (hasta - phi) / h;
  // Recorta el tramo a los radios del disco; u es casi recta dentro del paso.
  float cambio = n.x - e.x;
  if (abs(cambio) > 1e-7) {
    float ta = (1.0 / u_disco_r_ext - e.x) / cambio;
    float tb = (1.0 / u_disco_r_int - e.x) / cambio;
    t = max(t, min(ta, tb) - 0.02);
    fin = min(fin, max(ta, tb) + 0.02);
  }
  bool primera = true;
  while (t < fin && muestras > 0 && transmitancia > 0.01) {
    muestras--;
    float s = 1.0 - t;
    float u = (1.0 + 2.0 * t) * s * s * e.x + t * s * s * h * e.y
      + t * t * (3.0 - 2.0 * t) * n.x - t * t * s * h * n.y;
    u = clamp(u, 1e-3, U_CAPTURA);
    float r = 1.0 / u;
    // Longitud propia por unidad de angulo (fisica/08, seccion 8.2).
    float dlDphi = r * r * sqrt(invB2 / (1.0 - 2.0 * u));
    float dt = DISCO_PASO * r / (dlDphi * h);
    if (primera) {
      dt *= azar; // evita que las muestras dibujen capas
      primera = false;
    }
    dt = min(dt, fin - t);
    float angulo = phi + (t + 0.5 * dt) * h;
    vec3 posicion = r * (cos(angulo) * e1 + sin(angulo) * e2);
    float pixel = 2.0 * tan(0.5 * u_fov) / u_resolucion.y * length(posicion - u_camara_r * e1);
    muestraGas(posicion, r, dlDphi * h * dt, xi, pixel, luz, transmitancia);
    t += dt;
  }
}

// Mismo algoritmo que fisica/05, sin r minimo ni lista de puntos. El gas ocupa
// |z| / r < DISCO_SENO_MAX, es decir, un intervalo de angulos alrededor de cada cruce.
int trazarRayo(float u0, float du0, vec3 e1, vec3 e2, float xi,
    out float phiFinal, out vec3 luz, out float transmitancia) {
  luz = vec3(0.0);
  transmitancia = 1.0;
  vec2 e = vec2(u0, du0);
  float invB2 = du0 * du0 + u0 * u0 * (1.0 - 2.0 * u0);
  float azar = azarPixel();
  int muestras = DISCO_MUESTRAS;

  float amplitud = length(vec2(e1.z, e2.z));
  float semiancho = amplitud > DISCO_SENO_MAX ? asin(DISCO_SENO_MAX / amplitud) : 0.5 * PI;
  float phiCruce = atan(-e1.z, e2.z);
  if (phiCruce > 0.0) {
    phiCruce -= PI; // el cruce anterior cuenta si la camara esta dentro del gas
  }

  float phi = 0.0;
  for (int i = 0; i < u_pasos_max; i++) {
    float h = H_MAX / (1.0 + 5.0 * abs(e.y));
    vec2 n = pasoRK4(e, h);
    if (u_ver_disco) {
      for (int k = 0; k < 2; k++) {
        float desde = max(phi, phiCruce - semiancho);
        float hasta = min(phi + h, phiCruce + semiancho);
        if (desde < hasta) {
          recorrerGas(e, n, h, phi, desde, hasta, e1, e2, invB2, xi, azar,
            muestras, luz, transmitancia);
        }
        if (phi + h < phiCruce + semiancho) {
          break;
        }
        phiCruce += PI;
      }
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
    if (transmitancia <= 0.01) {
      transmitancia = 0.0;
      phiFinal = phi;
      return CAE; // el gas tapa todo lo que hay detras
    }
  }
  phiFinal = phi;
  return SIN_PASOS;
}

// Sigue la mirada n desde la camara. Si escapa, d es el punto del cielo que se ve;
// luz y transmitancia son lo que emite y lo que deja pasar el gas por el camino.
int mirar(vec3 n, vec3 radial, out vec3 d, out vec3 luz, out float transmitancia) {
  d = n;
  luz = vec3(0.0);
  transmitancia = 1.0;
  float cosA = -dot(n, radial);
  vec3 p = n + cosA * radial;
  float sinA = length(p);
  if (sinA < SENO_MINIMO) {
    return cosA > 0.0 ? CAE : ESCAPA;
  }
  vec3 e2 = p / sinA;
  float u0 = 1.0 / u_camara_r;
  float du0 = u0 * sqrt(1.0 - 2.0 * u0) * cosA / sinA;
  // Menos: el foton real recorre el camino al reves (fisica/07, seccion 7.2).
  float xi = -u_camara_r * sinA / sqrt(1.0 - 2.0 * u0) * (radial.x * e2.y - radial.y * e2.x);
  float phiFinal;
  int fin = trazarRayo(u0, du0, radial, e2, xi, phiFinal, luz, transmitancia);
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
  vec2 pixel = gl_FragCoord.xy + u_desvio;
  float x = (2.0 * pixel.x / u_resolucion.x - 1.0)
    * (u_resolucion.x / u_resolucion.y) * escala;
  float y = (2.0 * pixel.y / u_resolucion.y - 1.0) * escala;
  vec3 n = normalize(-radial + x * derecha + y * arriba);

  vec3 d;
  vec3 luz;
  float transmitancia;
  int fin;
  if (u_giro > 0.0) {
    vec3 local = vec3(dot(n, radial), dot(n, derecha), dot(n, arriba));
    fin = mirarKerr(local, d, luz, transmitancia);
  } else {
    fin = mirar(n, radial, d, luz, transmitancia);
  }
  vec3 color = vec3(0.0);
  if (fin == ESCAPA) {
    color = colorCielo(d, u_ver_cielo, u_ver_rejilla) * u_exposicion;
    if (u_corrimiento_grav) {
      float f = 1.0 - 2.0 * u_camara_r
        / (u_camara_r * u_camara_r + u_giro * u_giro * ci * ci);
      color /= f * f; // g^4 de una camara quieta (fisica/07, seccion 7.6)
    }
  } else if (fin == SIN_PASOS) {
    color = vec3(1.0, 0.0, 1.0); // fallo visible: no confundir con la sombra
  }
  color = color * transmitancia + luz * u_exposicion;
  colorSalida = vec4(clamp(color, 0.0, 1000.0), 1.0);
}
