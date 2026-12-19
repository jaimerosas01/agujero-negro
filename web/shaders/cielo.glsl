// Cielo procedural: fondo, estrellas por celdas de cubo y rejilla.
// Trozo de GLSL ES 3.00 para pegar dentro de otro shader (sin cabecera ni punto de entrada).

const float CIELO_PASO_REJILLA = 0.2617993877991494; // pi/12 = 15 grados
const float CIELO_SIGMA_ESTRELLA = 0.0011;
const float CIELO_CELDAS = 48.0;
const float CIELO_CUATRO_ENTRE_PI = 1.2732395447351628;

highp uint cieloHash(highp uint x) {
    x ^= x >> 16u;
    x *= 0x7feb352du;
    x ^= x >> 15u;
    x *= 0x846ca68bu;
    x ^= x >> 16u;
    return x;
}

float cieloAzar(highp uint h) {
    return float(h >> 8u) * (1.0 / 16777216.0);
}

void cieloCaraCubo(vec3 d, out int cara, out vec2 uv) {
    vec3 a = abs(d);
    if (a.x >= a.y && a.x >= a.z) {
        if (d.x >= 0.0) {
            cara = 0;
        } else {
            cara = 1;
        }
        uv = d.yz / max(a.x, 1e-8);
    } else if (a.y >= a.z) {
        if (d.y >= 0.0) {
            cara = 2;
        } else {
            cara = 3;
        }
        uv = d.zx / max(a.y, 1e-8);
    } else {
        if (d.z >= 0.0) {
            cara = 4;
        } else {
            cara = 5;
        }
        uv = d.xy / max(a.z, 1e-8);
    }
}

vec3 cieloDireccionCubo(int cara, vec2 uv) {
    vec3 dir;
    if (cara == 0) {
        dir = vec3(1.0, uv.x, uv.y);
    } else if (cara == 1) {
        dir = vec3(-1.0, uv.x, uv.y);
    } else if (cara == 2) {
        dir = vec3(uv.y, 1.0, uv.x);
    } else if (cara == 3) {
        dir = vec3(uv.y, -1.0, uv.x);
    } else if (cara == 4) {
        dir = vec3(uv.x, uv.y, 1.0);
    } else {
        dir = vec3(uv.x, uv.y, -1.0);
    }
    return normalize(dir);
}

vec3 cieloEstrellas(vec3 d) {
    int cara;
    vec2 uv;
    cieloCaraCubo(d, cara, uv);

    // Celdas iguales en angulo, no en uv: asi no se amontonan en las esquinas del cubo.
    vec2 rejilla = (atan(uv) * CIELO_CUATRO_ENTRE_PI + 1.0) * 0.5 * CIELO_CELDAS;
    ivec2 celda = clamp(ivec2(floor(rejilla)), ivec2(0), ivec2(int(CIELO_CELDAS) - 1));

    highp uint caraU = uint(cara);
    highp uint filaU = uint(celda.y);
    highp uint colU = uint(celda.x);
    highp uint id = (caraU << 20u) | (filaU << 10u) | colU;
    highp uint h1 = cieloHash(id);
    if (cieloAzar(h1) > 0.62) {
        return vec3(0.0);
    }

    highp uint h2 = cieloHash(h1 ^ 0x9e3779b9u);
    highp uint h3 = cieloHash(h2 ^ 0x85ebca6bu);

    // No se usa h1: ya decide si hay estrella y sesgaria la posicion.
    float rxC = float((h3 >> 16u) & 0xffffu) * (1.0 / 65535.0);
    float ryC = float(h2 & 0xffffu) * (1.0 / 65535.0);

    // La estrella se queda dentro de la celda, lejos de sus bordes.
    const float margen = 0.24;
    vec2 local = vec2(margen + (1.0 - 2.0 * margen) * rxC,
                      margen + (1.0 - 2.0 * margen) * ryC);
    vec2 uvEstrella = tan(((vec2(celda) + local) / CIELO_CELDAS * 2.0 - 1.0) / CIELO_CUATRO_ENTRE_PI);
    vec3 dirEstrella = cieloDireccionCubo(cara, uvEstrella);

    float rBrillo = float((h2 >> 16u) & 0xffffu) * (1.0 / 65535.0);
    float rColor = float(h3 & 0xffffu) * (1.0 / 65535.0);
    float brillo = 0.07 + 1.8 * pow(rBrillo, 7.0);
    vec3 tono = mix(vec3(0.55, 0.72, 1.0), vec3(1.0, 0.72, 0.46), rColor);

    // Angulo exacto entre d y la estrella, estable tambien para angulos pequenos.
    float ang = atan(length(cross(d, dirEstrella)), dot(d, dirEstrella));
    float cociente = ang / CIELO_SIGMA_ESTRELLA;
    float perfil = exp(-0.5 * cociente * cociente);
    return tono * brillo * perfil;
}

vec3 cieloFondo(vec3 d) {
    vec3 base = vec3(0.0011, 0.0016, 0.0027);

    // Banda tenue tipo Via Lactea, inclinada respecto al eje z.
    vec3 normalVia = normalize(vec3(0.38, -0.52, 0.76));
    float latVia = dot(d, normalVia);
    float banda = exp(-0.5 * latVia * latVia / (0.17 * 0.17));
    float nucleo = exp(-0.5 * latVia * latVia / (0.045 * 0.045));
    float variacion = 0.55 + 0.25 * sin(d.x * 6.0 + d.y * 4.0 + d.z * 3.0 + 0.7)
                           + 0.20 * sin(d.y * 11.0 - d.z * 7.0 + 1.9);
    variacion = clamp(variacion, 0.15, 1.0);
    float intensidad = (0.65 * banda + 0.35 * nucleo) * variacion;
    vec3 colorVia = vec3(0.030, 0.034, 0.050);
    return base + colorVia * intensidad;
}

vec3 cieloRejilla(vec3 colorBase, vec3 d) {
    const float ancho = 0.0014;
    const float suave = 0.0005;

    float lat = asin(clamp(d.z, -1.0, 1.0));
    float acimut = atan(d.y, d.x);

    float indicePar = floor(lat / CIELO_PASO_REJILLA + 0.5);
    float distPar = abs(lat - indicePar * CIELO_PASO_REJILLA);
    bool esEcuador = abs(indicePar) < 0.5;
    float anchoPar = esEcuador ? 0.0020 : ancho;
    float alfaPar = 1.0 - smoothstep(anchoPar - suave, anchoPar + suave, distPar);

    float indiceMer = floor(acimut / CIELO_PASO_REJILLA + 0.5);
    float angMer = indiceMer * CIELO_PASO_REJILLA;
    vec3 normalMer = vec3(-sin(angMer), cos(angMer), 0.0);
    float distMer = asin(clamp(abs(dot(d, normalMer)), 0.0, 1.0));
    float alfaMer = 1.0 - smoothstep(ancho - suave, ancho + suave, distMer);

    vec3 colorNorte = vec3(0.25, 0.55, 1.0);
    vec3 colorSur = vec3(1.0, 0.42, 0.20);
    vec3 colorEcuador = vec3(1.0, 0.88, 0.65);
    vec3 colorHemisferio = d.z >= 0.0 ? colorNorte : colorSur;
    vec3 colorParalela = esEcuador ? colorEcuador : colorHemisferio;

    vec3 color = mix(colorBase, colorHemisferio, alfaMer * 0.9);
    color = mix(color, colorParalela, alfaPar);
    return color;
}

vec3 colorCielo(vec3 d, bool verEstrellas, bool verRejilla) {
    vec3 color = cieloFondo(d);
    if (verEstrellas) {
        color += cieloEstrellas(d);
    }
    if (verRejilla) {
        color = cieloRejilla(color, d);
    }
    return color;
}
