"""Tests de la referencia de Kerr (fisica/09-kerr.md)."""

import json
import math
import unittest
from pathlib import Path

import integrador
from generar_referencia_kerr import generar_datos
from kerr import derivadas, iniciar_rayo, paso_rk4, trazar_rayo

REFERENCIA = Path(__file__).resolve().parent.parent / "pruebas" / "referencia-kerr.json"


def n_desde_angulos(alfa, beta):
    """Componentes locales (radial, derecha, arriba) de la direccion."""
    return [
        -math.cos(alfa),
        math.sin(alfa) * math.cos(beta),
        math.sin(alfa) * math.sin(beta),
    ]


def base_camara(inclinacion):
    """Base de la camara en acimut 0 (CONVENCIONES.md)."""
    s = math.sin(inclinacion)
    c = math.cos(inclinacion)
    radial = (s, 0.0, c)
    derecha = (0.0, 1.0, 0.0)
    arriba = (-c, 0.0, s)
    return radial, derecha, arriba


def n_local_a_mundo(inclinacion, n):
    radial, derecha, arriba = base_camara(inclinacion)
    kr, kd, ka = n
    return tuple(
        kr * radial[j] + kd * derecha[j] + ka * arriba[j] for j in range(3)
    )


def direccion_en_schwarzschild(r, inclinacion, n):
    """Direccion final con integrador.py segun fisica/04-camara.md."""
    kr, kd, ka = n
    radial, derecha, arriba = base_camara(inclinacion)
    n_mundo = n_local_a_mundo(inclinacion, n)
    cos_a = -kr
    p = tuple(n_mundo[j] + cos_a * radial[j] for j in range(3))
    sin_a = math.sqrt(sum(x * x for x in p))
    u0 = 1.0 / r
    du0 = u0 * math.sqrt(1.0 - 2.0 * u0) * cos_a / sin_a
    rayo = integrador.trazar_rayo(u0, du0)
    if rayo["cae"]:
        return True, None
    e2 = tuple(x / sin_a for x in p)
    phi_final = rayo["phi_final"]
    d = [
        math.cos(phi_final) * radial[j] + math.sin(phi_final) * e2[j]
        for j in range(3)
    ]
    return False, d


def rayo_borde_sombra(giro, rf, eps):
    """Lanza desde el ecuador el rayo critico perturbado de §9.4."""
    r0 = 50.0
    a = giro
    xi_c = (rf * rf * (3.0 - rf) - a * a * (rf + 1.0)) / (a * (rf - 1.0))
    eta_c = rf**3 * (4.0 * a * a - rf * (rf - 3.0) ** 2) / (a * a * (rf - 1.0) ** 2)
    xi = xi_c * (1.0 - eps)
    eta = eta_c * (1.0 - eps) ** 2

    n_cuad = 1.0 - 2.0 / r0
    n_raiz = math.sqrt(n_cuad)
    delta = r0 * r0 - 2.0 * r0 + a * a
    kd = -(n_cuad * xi + 2.0 * a / r0) / math.sqrt(delta)
    ka = n_raiz * math.sqrt(eta) / r0
    kr = -math.sqrt(1.0 - kd * kd - ka * ka)
    return trazar_rayo(a, r0, math.pi / 2.0, [kr, kd, ka])


class TestAceptacion(unittest.TestCase):
    def comprobar_d(self, giro, r, inclinacion, alfa, beta, esperada):
        resultado = trazar_rayo(
            giro, r, inclinacion, n_desde_angulos(alfa, beta)
        )
        self.assertFalse(resultado["cae"])
        for obtenida, valor in zip(resultado["d"], esperada):
            self.assertAlmostEqual(obtenida, valor, delta=1e-7)

    def test_direcciones(self):
        self.comprobar_d(
            0.9, 30.0, 1.4, 0.3, 0.5, (-0.81795059, -0.40999706, -0.40355823)
        )
        self.comprobar_d(
            0.9,
            30.0,
            1.4,
            0.3,
            0.5 + math.pi,
            (-0.96700246, 0.24686925, -0.06294298),
        )
        self.comprobar_d(
            0.99, 10.0, 0.6, 0.8, 2.0, (-0.65836972, 0.01423957, -0.75255999)
        )

    def test_caida_en_el_borde(self):
        cae = trazar_rayo(0.9, 30.0, 1.4, n_desde_angulos(0.2, 0.0))
        escapa = trazar_rayo(0.9, 30.0, 1.4, n_desde_angulos(0.2, math.pi))
        self.assertTrue(cae["cae"])
        self.assertIsNone(cae["d"])
        self.assertFalse(escapa["cae"])


class TestSchwarzschild(unittest.TestCase):
    def test_giro_cero_coincide_con_integrador(self):
        rayos = 0
        for r, inclinacion in [(6.0, 0.3), (10.0, 1.2), (30.0, 1.4), (40.0, 2.0)]:
            for alfa in (0.2, 0.5, 1.0):
                for beta in (0.4, 3.0):
                    n = n_desde_angulos(alfa, beta)
                    with self.subTest(r=r, alfa=alfa, beta=beta):
                        cae_sch, d_sch = direccion_en_schwarzschild(
                            r, inclinacion, n
                        )
                        resultado = trazar_rayo(0.0, r, inclinacion, n)
                        self.assertEqual(resultado["cae"], cae_sch)
                        if not cae_sch:
                            for j in range(3):
                                self.assertAlmostEqual(
                                    resultado["d"][j], d_sch[j], delta=1e-7
                                )
                        rayos += 1
        self.assertGreaterEqual(rayos, 10)


class TestBordeSombra(unittest.TestCase):
    def test_borde_de_la_sombra(self):
        eps = 2e-4
        for giro in (0.3, 0.9, 0.99):
            r1 = 2.0 * (1.0 + math.cos(2.0 / 3.0 * math.acos(-giro)))
            r2 = 2.0 * (1.0 + math.cos(2.0 / 3.0 * math.acos(giro)))
            for k in range(1, 12):
                rf = r1 + (r2 - r1) * k / 12.0
                with self.subTest(giro=giro, rf=rf):
                    interior = rayo_borde_sombra(giro, rf, eps)
                    exterior = rayo_borde_sombra(giro, rf, -eps)
                    self.assertTrue(interior["cae"])
                    self.assertFalse(exterior["cae"])


class TestConservacion(unittest.TestCase):
    def test_invariantes_a_lo_largo_del_rayo(self):
        giro = 0.9
        n = n_desde_angulos(0.3, 0.5)
        inicio = iniciar_rayo(giro, 30.0, 1.4, n)
        xi = inicio["xi"]
        eta = inicio["eta"]
        estado = inicio["estado"]
        r_plus = 1.0 + math.sqrt(1.0 - giro * giro)
        u_captura = 1.0 / (1.00005 * r_plus)

        for _ in range(200000):
            h = 0.002 / (
                math.sqrt(
                    estado[5] ** 2 + estado[6] ** 2 + estado[7] ** 2
                )
                + 5.0 * abs(estado[1])
            )
            estado = paso_rk4(estado, h, giro, xi, eta)

            norma = math.sqrt(estado[2] ** 2 + estado[3] ** 2 + estado[4] ** 2)
            self.assertAlmostEqual(norma, 1.0, delta=1e-8)
            invariante = (
                estado[5] ** 2
                + estado[6] ** 2
                + estado[7] ** 2
                - giro * giro * estado[4] ** 2
            )
            self.assertAlmostEqual(invariante, xi * xi + eta, delta=1e-8)

            if estado[0] >= u_captura or estado[0] <= 0.0:
                break
        else:
            self.fail("El rayo no termino en 200000 pasos")

    def test_derivadas_iniciales(self):
        inicio = iniciar_rayo(0.9, 30.0, 1.4, n_desde_angulos(0.3, 0.5))
        estado = inicio["estado"]
        derivs = derivadas(estado, 0.9, inicio["xi"], inicio["eta"])
        self.assertEqual(len(derivs), 9)
        self.assertEqual(derivs[0], estado[1])
        self.assertEqual(derivs[2], estado[5])
        self.assertEqual(derivs[3], estado[6])
        self.assertEqual(derivs[4], estado[7])


class TestSimetria(unittest.TestCase):
    def test_reflexion_ecuatorial(self):
        giro = 0.9
        r = 30.0
        inclinacion = 1.4
        kr, kd, ka = n_desde_angulos(0.3, 0.5)
        directo = trazar_rayo(giro, r, inclinacion, [kr, kd, ka])
        reflejado = trazar_rayo(
            giro, r, math.pi - inclinacion, [kr, kd, -ka]
        )
        self.assertFalse(directo["cae"])
        self.assertFalse(reflejado["cae"])
        self.assertAlmostEqual(reflejado["d"][0], directo["d"][0], delta=1e-12)
        self.assertAlmostEqual(reflejado["d"][1], directo["d"][1], delta=1e-12)
        self.assertAlmostEqual(reflejado["d"][2], -directo["d"][2], delta=1e-12)


class TestFicheroDeReferencia(unittest.TestCase):
    def test_json_coincide_con_el_generado(self):
        guardado = json.loads(REFERENCIA.read_text(encoding="utf-8"))
        generado = generar_datos()
        self.assertEqual(guardado["version"], generado["version"])
        self.assertEqual(len(guardado["rayos"]), len(generado["rayos"]))
        # La ultima cifra cambia entre Linux y macOS: se compara con tolerancia.
        for a, b in zip(guardado["rayos"], generado["rayos"]):
            for clave in ("giro", "r", "inclinacion", "cae"):
                self.assertEqual(a[clave], b[clave])
            for clave in ("n", "d"):
                for x, y in zip(a[clave] or [], b[clave] or []):
                    self.assertAlmostEqual(x, y, delta=1e-10)

    def test_esquema(self):
        datos = json.loads(REFERENCIA.read_text(encoding="utf-8"))
        self.assertEqual(datos["version"], 1)
        self.assertEqual(len(datos["rayos"]), 560)
        for rayo in datos["rayos"]:
            self.assertEqual(
                set(rayo), {"giro", "r", "inclinacion", "n", "cae", "d"}
            )
            if rayo["cae"]:
                self.assertIsNone(rayo["d"])
            else:
                self.assertEqual(len(rayo["d"]), 3)


if __name__ == "__main__":
    unittest.main()
