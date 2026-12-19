"""Integrador de referencia para rayos de luz en Schwarzschild.

Implementa el algoritmo descrito en fisica/05-integracion.md usando
solo la biblioteca estandar de Python.
"""

import math

# Maximo de pasos por rayo para el paso por defecto (fisica/05-integracion.md).
MAX_PASOS = 200000


def derivadas(u, du):
    """Devuelve (du/dphi, d2u/dphi2) para u'' = 3u^2 - u."""
    return du, 3.0 * u * u - u


def paso_rk4(u, du, h):
    """Un paso de RK4 clasico sobre el sistema (u, du)."""
    k1u, k1du = derivadas(u, du)
    k2u, k2du = derivadas(u + 0.5 * h * k1u, du + 0.5 * h * k1du)
    k3u, k3du = derivadas(u + 0.5 * h * k2u, du + 0.5 * h * k2du)
    k4u, k4du = derivadas(u + h * k3u, du + h * k3du)

    u_n = u + h * (k1u + 2.0 * k2u + 2.0 * k3u + k4u) / 6.0
    du_n = du + h * (k1du + 2.0 * k2du + 2.0 * k3du + k4du) / 6.0
    return u_n, du_n


def trazar_rayo(u0, du0, h_max=0.002):
    """Integra un rayo desde (u0, du0) y devuelve su resultado."""
    phi = 0.0
    u = u0
    du = du0
    u_max = u0
    puntos = [(0.0, u0)]

    for _ in range(MAX_PASOS):
        h = h_max / (1.0 + 5.0 * abs(du))
        u_n, du_n = paso_rk4(u, du, h)

        # 1. Captura
        if u_n >= 1.0 / 2.0001:
            phi_final = phi + h
            puntos.append((phi_final, u_n))
            return {
                "cae": True,
                "phi_final": phi_final,
                "r_min": None,
                "puntos": puntos,
            }

        # 2. Maximo acercamiento
        if du > 0.0 and du_n <= 0.0:
            u_max = u_n - du_n * du_n / (2.0 * (3.0 * u_n * u_n - u_n))

        # 3. Escape
        if u_n <= 0.0:
            phi_final = phi + h - u_n / du_n
            puntos.append((phi_final, 0.0))
            return {
                "cae": False,
                "phi_final": phi_final,
                "r_min": 1.0 / u_max,
                "puntos": puntos,
            }

        # 4. Avanzar
        phi += h
        u = u_n
        du = du_n
        puntos.append((phi, u))

    raise RuntimeError("Se agoto el maximo de pasos sin captura ni escape")


def desviacion(b):
    """Desviacion Delta phi = phi_final - pi para un rayo con impacto b > 0."""
    if b <= 0.0:
        raise ValueError("b debe ser mayor que cero")
    rayo = trazar_rayo(0.0, 1.0 / b)
    if rayo["cae"]:
        return {
            "cae": True,
            "desviacion": None,
            "r_min": None,
        }
    return {
        "cae": False,
        "desviacion": rayo["phi_final"] - math.pi,
        "r_min": rayo["r_min"],
    }
