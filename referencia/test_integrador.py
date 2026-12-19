"""Tests de la referencia contra resultados exactos de Schwarzschild.

Las fórmulas están en fisica/02-orbita-luz.md y fisica/03-desviacion.md.
"""

import json
import math
import unittest
from pathlib import Path

from integrador import desviacion, paso_rk4, trazar_rayo

B_CRITICO = 3.0 * math.sqrt(3.0)
REFERENCIA = Path(__file__).resolve().parent.parent / "pruebas" / "referencia.json"


def r_min_exacto(b):
    """Raíz exterior de r^3 - b^2 r + 2 b^2 = 0."""
    return 2.0 * b / math.sqrt(3.0) * math.cos(math.acos(-B_CRITICO / b) / 3.0)


def desviacion_exacta(b, n=2000):
    """Desviación por cuadratura, sin integrar la ecuación de la órbita.

    phi = 2 * integral de du / sqrt(1/b^2 - u^2 + 2u^3) entre 0 y u1 = 1/r_min.
    El cambio u = u1 - s^2 quita la singularidad de u1; u2 y u3 son las otras
    dos raíces del polinomio. Se integra con Simpson (n par).
    """
    u1 = 1.0 / r_min_exacto(b)
    suma = 0.5 - u1
    producto = -1.0 / (2.0 * b * b * u1)
    raiz = math.sqrt(suma * suma - 4.0 * producto)
    u2, u3 = (suma + raiz) / 2.0, (suma - raiz) / 2.0

    def f(s):
        u = u1 - s * s
        return 2.0 / math.sqrt(2.0 * (u2 - u) * (u - u3))

    s1 = math.sqrt(u1)
    h = s1 / n
    total = f(0.0) + f(s1)
    total += sum((4 if i % 2 else 2) * f(i * h) for i in range(1, n))
    return 2.0 * total * h / 3.0 - math.pi


class TestRayoCritico(unittest.TestCase):
    def test_parametro_de_impacto_critico(self):
        cae, escapa = 5.0, 5.5
        while escapa - cae > 1e-8:
            b = (cae + escapa) / 2.0
            if desviacion(b)["cae"]:
                cae = b
            else:
                escapa = b
        self.assertAlmostEqual(escapa, B_CRITICO, delta=1e-7)

    def test_r_min_tiende_a_la_esfera_de_fotones(self):
        distancias = [desviacion(B_CRITICO + e)["r_min"] - 3.0 for e in (1e-2, 1e-4, 1e-6)]
        self.assertGreater(distancias[0], distancias[1])
        self.assertGreater(distancias[1], distancias[2])
        self.assertGreater(distancias[2], 0.0)
        self.assertLess(distancias[2], 2e-3)


class TestDesviacion(unittest.TestCase):
    def test_primer_orden_de_einstein(self):
        b = 1000.0
        self.assertLess(abs(desviacion(b)["desviacion"] / (4.0 / b) - 1.0), 0.01)

    def test_segundo_orden(self):
        b = 100.0
        esperada = 4.0 / b + 15.0 * math.pi / (4.0 * b * b)
        self.assertLess(abs(desviacion(b)["desviacion"] / esperada - 1.0), 0.005)

    def test_solucion_exacta(self):
        for b in (5.1962, 5.25, 5.7, 6.5, 9.0, 12.0, 40.0, 226.0, 840.0):
            with self.subTest(b=b):
                rayo = desviacion(b)
                self.assertFalse(rayo["cae"])
                self.assertAlmostEqual(rayo["desviacion"], desviacion_exacta(b), delta=1e-8)
                self.assertAlmostEqual(rayo["r_min"], r_min_exacto(b), delta=1e-8)

    def test_b_no_positivo_da_error(self):
        for b in (0.0, -1.0):
            with self.subTest(b=b), self.assertRaises(ValueError):
                desviacion(b)


class TestTrazado(unittest.TestCase):
    def test_se_conserva_el_parametro_de_impacto(self):
        """du^2 + u^2 (1 - 2u) = 1/b^2 durante todo el rayo."""
        for b in (2.0, 5.2, 10.0):
            with self.subTest(b=b):
                u, du = 0.0, 1.0 / b
                while 0.0 <= u < 0.5:
                    self.assertAlmostEqual(du * du + u * u * (1.0 - 2.0 * u), 1.0 / b**2, delta=1e-10)
                    u, du = paso_rk4(u, du, 0.002)

    def test_paso_adaptativo(self):
        """En un rayo casi radial, u cambia como mucho h_max / 5 por paso."""
        h_max = 0.002
        puntos = trazar_rayo(0.0, 1.0 / 0.01, h_max)["puntos"]
        for (phi_a, u_a), (phi_b, u_b) in zip(puntos, puntos[1:]):
            self.assertLessEqual(phi_b - phi_a, h_max)
            self.assertLessEqual(abs(u_b - u_a), 1.01 * h_max / 5.0)

    def test_rayo_que_sale_hacia_fuera(self):
        rayo = trazar_rayo(1.0 / 20.0, -0.1)
        self.assertFalse(rayo["cae"])
        self.assertAlmostEqual(rayo["r_min"], 20.0)

    def test_puntos_de_principio_a_fin(self):
        escapa = trazar_rayo(0.0, 1.0 / 10.0)
        self.assertEqual(tuple(escapa["puntos"][0]), (0.0, 0.0))
        self.assertEqual(tuple(escapa["puntos"][-1]), (escapa["phi_final"], 0.0))
        cae = trazar_rayo(0.0, 1.0 / 2.0)
        self.assertEqual(cae["puntos"][-1][0], cae["phi_final"])
        self.assertGreaterEqual(cae["puntos"][-1][1], 1.0 / 2.0001)


class TestFicheroDeReferencia(unittest.TestCase):
    def test_contenido(self):
        datos = json.loads(REFERENCIA.read_text(encoding="utf-8"))
        self.assertEqual(datos["version"], 1)
        self.assertEqual(len(datos["rayos"]), 21)
        for rayo in datos["rayos"]:
            b = rayo["b"]
            with self.subTest(b=b):
                self.assertEqual(rayo["cae"], b < B_CRITICO)
                if rayo["cae"]:
                    self.assertIsNone(rayo["desviacion"])
                    self.assertIsNone(rayo["r_min"])
                else:
                    self.assertAlmostEqual(rayo["desviacion"], desviacion_exacta(b), delta=1e-8)
                    self.assertAlmostEqual(rayo["r_min"], r_min_exacto(b), delta=1e-8)


if __name__ == "__main__":
    unittest.main()
