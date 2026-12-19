"""Genera la tabla de color por temperatura en web/shaders/color.glsl.

Usa las formulas de fisica/07-corrimiento.md, seccion 7.5, con solo la
biblioteca estandar de Python.
"""

import math
from pathlib import Path

TEMPERATURA_MIN = 1000.0
TEMPERATURA_MAX = 40000.0
NUM_TEMPERATURAS = 64


def gaussiana(longitud, mu, sigma1, sigma2):
    """Perfil G(lambda; mu, sigma1, sigma2) de la aproximacion CIE."""
    if longitud < mu:
        sigma = sigma1
    else:
        sigma = sigma2
    return math.exp(-0.5 * ((longitud - mu) / sigma) ** 2)


def cie_1931(longitud):
    """Aproximacion de Wyman, Sloan y Shirley (2013) a x, y, z CIE 1931."""
    x = (
        1.056 * gaussiana(longitud, 599.8, 37.9, 31.0)
        + 0.362 * gaussiana(longitud, 442.0, 16.0, 26.7)
        - 0.065 * gaussiana(longitud, 501.1, 20.4, 26.2)
    )
    y = (
        0.821 * gaussiana(longitud, 568.8, 46.9, 40.5)
        + 0.286 * gaussiana(longitud, 530.9, 16.3, 31.1)
    )
    z = (
        1.217 * gaussiana(longitud, 437.0, 11.8, 36.0)
        + 0.681 * gaussiana(longitud, 459.0, 26.0, 13.8)
    )
    return x, y, z


def planck(longitud, temperatura):
    """Espectro de Planck B(lambda, T), con lambda en nm y T en kelvin."""
    exponente = 1.438777e7 / (longitud * temperatura)
    return (longitud ** -5) / (math.exp(exponente) - 1.0)


def color_kelvin(kelvin, muestras):
    """Color RGB lineal con luminancia 1 para una temperatura en kelvin."""
    suma_x = 0.0
    suma_y = 0.0
    suma_z = 0.0
    for longitud, x_bar, y_bar, z_bar in muestras:
        brillo = planck(longitud, kelvin)
        suma_x += brillo * x_bar
        suma_y += brillo * y_bar
        suma_z += brillo * z_bar

    x = suma_x / suma_y
    y = 1.0
    z = suma_z / suma_y

    r = 3.2406 * x - 1.5372 * y - 0.4986 * z
    g = -0.9689 * x + 1.8758 * y + 0.0415 * z
    b = 0.0557 * x - 0.2040 * y + 1.0570 * z

    r = max(0.0, r)
    g = max(0.0, g)
    b = max(0.0, b)

    luminancia = 0.2126 * r + 0.7152 * g + 0.0722 * b
    return r / luminancia, g / luminancia, b / luminancia


def temperaturas_tabla():
    """64 temperaturas repartidas por igual en logaritmo, extremos incluidos."""
    paso = (math.log(TEMPERATURA_MAX) - math.log(TEMPERATURA_MIN)) / (
        NUM_TEMPERATURAS - 1
    )
    return [
        math.exp(math.log(TEMPERATURA_MIN) + i * paso)
        for i in range(NUM_TEMPERATURAS)
    ]


def generar_glsl(tabla):
    lineas = [
        "// generado por referencia/generar_color.py, no editar",
        "",
        "const vec3 COLOR_TABLA[64] = vec3[64](",
    ]
    for indice, (r, g, b) in enumerate(tabla):
        coma = "," if indice < len(tabla) - 1 else ""
        lineas.append(f"    vec3({r:.5f}, {g:.5f}, {b:.5f}){coma}")
    lineas.extend(
        [
            ");",
            "",
            "vec3 colorTemperatura(float kelvin) {",
            "    float t = clamp(kelvin, 1000.0, 40000.0);",
            "    float pos = log(t / 1000.0) / log(40.0) * 63.0;",
            "    int i = int(floor(pos));",
            "    if (i >= 63) {",
            "        return COLOR_TABLA[63];",
            "    }",
            "    float f = pos - float(i);",
            "    return mix(COLOR_TABLA[i], COLOR_TABLA[i + 1], f);",
            "}",
            "",
        ]
    )
    return "\n".join(lineas)


def main():
    muestras = []
    for longitud in range(360, 830 + 1):
        x_bar, y_bar, z_bar = cie_1931(float(longitud))
        muestras.append((float(longitud), x_bar, y_bar, z_bar))

    tabla = [
        color_kelvin(temperatura, muestras) for temperatura in temperaturas_tabla()
    ]

    salida = Path(__file__).resolve().parent.parent / "web" / "shaders" / "color.glsl"
    salida.parent.mkdir(parents=True, exist_ok=True)
    salida.write_text(generar_glsl(tabla), encoding="utf-8")


if __name__ == "__main__":
    main()
