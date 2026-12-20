"""Integrador de referencia para rayos de luz en Kerr.

Implementa las ecuaciones y el algoritmo de fisica/09-kerr.md §9.1 a §9.3
usando solo la biblioteca estandar de Python.
"""

import math

# Maximo de pasos por rayo en la referencia (fisica/09-kerr.md §9.3).
MAX_PASOS = 200000


def iniciar_rayo(giro, r, inclinacion, n):
    """Calcula xi, eta y el estado inicial de un rayo (fisica/09-kerr.md §9.2).

    n son las componentes locales (hacia fuera, derecha, arriba) de la
    direccion en que se mira: (kr, kd, ka). La camara esta en acimut 0.
    """
    a = giro
    kr, kd, ka = n[0], n[1], n[2]

    s = math.sin(inclinacion)
    c = math.cos(inclinacion)
    sigma = r * r + a * a * c * c
    delta = r * r - 2.0 * r + a * a

    n_cuad = 1.0 - 2.0 * r / sigma
    raiz_n = math.sqrt(n_cuad)
    chi = -kd * math.sqrt(delta) / n_cuad - 2.0 * a * r * s / (sigma * n_cuad)
    p = ka * math.sqrt(sigma) / raiz_n

    xi = s * chi
    eta = p * p - a * a * c * c + c * c * chi * chi

    u = 1.0 / r
    du = -u * u * kr * math.sqrt(sigma * delta) / raiz_n
    nx = s
    ny = 0.0
    nz = c
    dnx = -c * p
    dny = -chi
    dnz = s * p
    arrastre = 0.0
    darrastre = -a * u * (2.0 - a * xi * u) / (1.0 - 2.0 * u + a * a * u * u)

    estado = [u, du, nx, ny, nz, dnx, dny, dnz, arrastre]
    return {"xi": xi, "eta": eta, "estado": estado}


def derivadas(estado, giro, xi, eta):
    """Devuelve las 9 derivadas respecto a lambda de fisica/09-kerr.md §9.1."""
    a = giro
    u = estado[0]
    du = estado[1]
    nx = estado[2]
    ny = estado[3]
    nz = estado[4]
    dnx = estado[5]
    dny = estado[6]
    dnz = estado[7]

    d2u = (
        (a * a - xi * xi - eta) * u
        + 3.0 * ((xi - a) * (xi - a) + eta) * u * u
        - 2.0 * a * a * eta * u * u * u
    )

    modulo_dn2 = dnx * dnx + dny * dny + dnz * dnz
    factor = modulo_dn2 + a * a * nz * nz

    d2nx = -factor * nx
    d2ny = -factor * ny
    d2nz = a * a * nz - factor * nz

    darrastre = -a * u * (2.0 - a * xi * u) / (1.0 - 2.0 * u + a * a * u * u)

    return [du, d2u, dnx, dny, dnz, d2nx, d2ny, d2nz, darrastre]


def paso_rk4(estado, h, giro, xi, eta):
    """Un paso de RK4 clasico sobre las 9 variables."""
    k1 = derivadas(estado, giro, xi, eta)

    estado2 = [estado[i] + 0.5 * h * k1[i] for i in range(9)]
    k2 = derivadas(estado2, giro, xi, eta)

    estado3 = [estado[i] + 0.5 * h * k2[i] for i in range(9)]
    k3 = derivadas(estado3, giro, xi, eta)

    estado4 = [estado[i] + h * k3[i] for i in range(9)]
    k4 = derivadas(estado4, giro, xi, eta)

    return [
        estado[i] + h * (k1[i] + 2.0 * k2[i] + 2.0 * k3[i] + k4[i]) / 6.0
        for i in range(9)
    ]


def trazar_rayo(giro, r, inclinacion, n, h_max=0.002):
    """Integra un rayo en Kerr desde la camara y devuelve su resultado."""
    a = giro
    inicio = iniciar_rayo(a, r, inclinacion, n)
    xi = inicio["xi"]
    eta = inicio["eta"]
    estado = inicio["estado"]

    r_plus = 1.0 + math.sqrt(1.0 - a * a)
    u_captura = 1.0 / (1.00005 * r_plus)

    pasos = 0
    for _ in range(MAX_PASOS):
        h = h_max / (
            math.sqrt(estado[5] * estado[5] + estado[6] * estado[6] + estado[7] * estado[7])
            + 5.0 * abs(estado[1])
        )
        estado_n = paso_rk4(estado, h, a, xi, eta)
        pasos += 1

        # 1. Captura
        if estado_n[0] >= u_captura:
            return {"cae": True, "d": None, "xi": xi, "eta": eta, "pasos": pasos}

        # 2. Escape
        if estado_n[0] <= 0.0:
            deriv_n = derivadas(estado_n, a, xi, eta)
            delta = -estado_n[0] / deriv_n[0]
            final = [estado_n[i] + delta * deriv_n[i] for i in range(9)]

            nx, ny, nz = final[2], final[3], final[4]
            norma = math.sqrt(nx * nx + ny * ny + nz * nz)
            nx /= norma
            ny /= norma
            nz /= norma

            phi = final[8]
            d = [
                nx * math.cos(phi) - ny * math.sin(phi),
                nx * math.sin(phi) + ny * math.cos(phi),
                nz,
            ]
            return {"cae": False, "d": d, "xi": xi, "eta": eta, "pasos": pasos}

        # 3. Avanzar
        estado = estado_n

    raise RuntimeError("Se agoto el maximo de pasos sin captura ni escape")
