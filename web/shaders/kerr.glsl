// Luz alrededor de un agujero que gira: fisica/09-kerr.md.
// Trozo de GLSL para rayo.frag. Solo se usa con u_giro > 0.

const float H_MAX_KERR = 0.1; // el error sigue siendo menor que un pixel (fisica/10, seccion 10.5)

// Estado de un rayo; las derivadas son respecto al tiempo de Mino.
struct RayoKerr {
  vec2 e;         // u = 1/r, du
  vec3 n;         // vector unitario: theta y la parte de phi sin arrastre
  vec3 v;         // dn
  float arrastre; // giro de phi que acumula el espacio
};

struct ConstantesKerr {
  float xi;
  float lineal;
  float cuadrado;
  float cubo;
};

RayoKerr derivadasKerr(RayoKerr y, ConstantesKerr k) {
  float u = y.e.x;
  float a2 = u_giro * u_giro;
  vec3 dv = -(dot(y.v, y.v) + a2 * y.n.z * y.n.z) * y.n;
  dv.z += a2 * y.n.z;
  return RayoKerr(
    vec2(y.e.y, u * (k.lineal + u * (k.cuadrado + u * k.cubo))),
    y.v,
    dv,
    -u_giro * u * (2.0 - u_giro * k.xi * u) / (1.0 - 2.0 * u + a2 * u * u)
  );
}

RayoKerr avanzarKerr(RayoKerr y, RayoKerr d, float h) {
  return RayoKerr(y.e + h * d.e, y.n + h * d.n, y.v + h * d.v, y.arrastre + h * d.arrastre);
}

RayoKerr pasoKerr(RayoKerr y, float h, ConstantesKerr k) {
  RayoKerr k1 = derivadasKerr(y, k);
  RayoKerr k2 = derivadasKerr(avanzarKerr(y, k1, 0.5 * h), k);
  RayoKerr k3 = derivadasKerr(avanzarKerr(y, k2, 0.5 * h), k);
  RayoKerr k4 = derivadasKerr(avanzarKerr(y, k3, h), k);
  float s = h / 6.0;
  return RayoKerr(
    y.e + s * (k1.e + 2.0 * k2.e + 2.0 * k3.e + k4.e),
    y.n + s * (k1.n + 2.0 * k2.n + 2.0 * k3.n + k4.n),
    y.v + s * (k1.v + 2.0 * k2.v + 2.0 * k3.v + k4.v),
    y.arrastre + s * (k1.arrastre + 2.0 * k2.arrastre + 2.0 * k3.arrastre + k4.arrastre)
  );
}

vec3 girarZ(vec3 n, float angulo) {
  float c = cos(angulo);
  float s = sin(angulo);
  return vec3(c * n.x - s * n.y, s * n.x + c * n.y, n.z);
}

// Recorre el gas dentro del paso que va de `y` a `z`, de duracion h.
void recorrerGasKerr(RayoKerr y, RayoKerr z, float h, float xi, vec3 camara, float azar,
    inout int muestras, inout vec3 luz, inout float transmitancia) {
  float t = 0.0;
  float fin = 1.0;
  // El gas ocupa |n.z| < DISCO_SENO_MAX; n.z y u son casi rectas dentro del paso.
  float cambio = z.n.z - y.n.z;
  if (abs(cambio) > 1e-7) {
    float ta = (-DISCO_SENO_MAX - y.n.z) / cambio;
    float tb = (DISCO_SENO_MAX - y.n.z) / cambio;
    t = max(t, min(ta, tb));
    fin = min(fin, max(ta, tb));
  } else if (abs(y.n.z) >= DISCO_SENO_MAX) {
    return;
  }
  cambio = z.e.x - y.e.x;
  if (abs(cambio) > 1e-7) {
    float ta = (1.0 / u_disco_r_ext - y.e.x) / cambio;
    float tb = (1.0 / u_disco_r_int - y.e.x) / cambio;
    t = max(t, min(ta, tb) - 0.02);
    fin = min(fin, max(ta, tb) + 0.02);
  }
  bool primera = true;
  while (t < fin && muestras > 0 && transmitancia > 0.01) {
    muestras--;
    float s = 1.0 - t;
    float u = (1.0 + 2.0 * t) * s * s * y.e.x + t * s * s * h * y.e.y
      + t * t * (3.0 - 2.0 * t) * z.e.x - t * t * s * h * z.e.y;
    u = clamp(u, 1e-3, 1.0 / u_disco_r_int);
    float r = 1.0 / u;
    // Longitud para el observador que no tiene momento angular (fisica/10, seccion 10.4).
    float a2 = u_giro * u_giro;
    float delta = r * r - 2.0 * r + a2;
    float area = (r * r + a2) * (r * r + a2) - a2 * delta;
    float dlDlambda = r * (1.0 - 2.0 * u_giro * r / area * xi) * sqrt(area / delta);
    float dt = DISCO_PASO * r / (dlDlambda * h);
    if (primera) {
      dt *= azar; // evita que las muestras dibujen capas
      primera = false;
    }
    dt = min(dt, fin - t);
    float centro = t + 0.5 * dt;
    vec3 n = normalize(mix(y.n, z.n, centro));
    vec3 posicion = r * girarZ(n, mix(y.arrastre, z.arrastre, centro));
    float pixel = 2.0 * tan(0.5 * u_fov) / u_resolucion.y * length(posicion - camara);
    muestraGas(posicion, r, dlDlambda * h * dt, xi, pixel, luz, transmitancia);
    t += dt;
  }
}

// Sigue la mirada `local` = (hacia fuera, derecha, arriba); el resto, como mirar().
int mirarKerr(vec3 local, out vec3 d, out vec3 luz, out float transmitancia) {
  luz = vec3(0.0);
  transmitancia = 1.0;
  float a2 = u_giro * u_giro;
  float s = sin(u_camara_inclinacion);
  float c = cos(u_camara_inclinacion);
  float r = u_camara_r;
  float sigma = r * r + a2 * c * c;
  float delta = r * r - 2.0 * r + a2;
  float n2 = 1.0 - 2.0 * r / sigma;
  float chi = -local.y * sqrt(delta) / n2 - 2.0 * u_giro * r * s / (sigma * n2);
  float p = local.z * sqrt(sigma / n2);
  float eta = p * p - a2 * c * c + c * c * chi * chi;
  ConstantesKerr k;
  k.xi = s * chi;
  k.lineal = a2 - k.xi * k.xi - eta;
  k.cuadrado = 3.0 * ((k.xi - u_giro) * (k.xi - u_giro) + eta);
  k.cubo = -2.0 * a2 * eta;

  vec3 camara = r * girarZ(vec3(s, 0.0, c), u_camara_acimut);
  RayoKerr y = RayoKerr(
    vec2(1.0 / r, -local.x * sqrt(sigma * delta / n2) / (r * r)),
    vec3(s, 0.0, c),
    vec3(-c * p, -chi, s * p),
    u_camara_acimut // el acimut solo gira el resultado
  );
  float uCaptura = 1.0 / (1.00005 * (1.0 + sqrt(1.0 - a2)));
  float azar = azarPixel();
  int muestras = DISCO_MUESTRAS;

  for (int i = 0; i < u_pasos_max; i++) {
    float h = H_MAX_KERR / (length(y.v) + 5.0 * abs(y.e.y));
    RayoKerr z = pasoKerr(y, h, k);
    if (u_ver_disco) {
      recorrerGasKerr(y, z, h, k.xi, camara, azar, muestras, luz, transmitancia);
    }
    if (z.e.x >= uCaptura) {
      d = z.n;
      return CAE;
    }
    if (z.e.x <= 0.0) {
      z = avanzarKerr(z, derivadasKerr(z, k), -z.e.x / z.e.y);
      d = girarZ(normalize(z.n), z.arrastre);
      return ESCAPA;
    }
    y = z;
    if (transmitancia <= 0.01) {
      transmitancia = 0.0;
      d = y.n;
      return CAE; // el gas tapa todo lo que hay detras
    }
  }
  d = y.n;
  return SIN_PASOS;
}
