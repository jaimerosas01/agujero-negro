"""Genera pruebas/referencia-kerr.json con los rayos de referencia en Kerr."""

import json
import math
from pathlib import Path

from kerr import trazar_rayo

GIROS = [0.0, 0.5, 0.9, 0.99]
RADIOS_INCLINACIONES = [(6.0, 0.3), (10.0, 1.2), (30.0, 1.4), (40.0, 2.0)]
ALFAS = [0.05, 0.1, 0.2, 0.3, 0.5, 1.0, 2.0]
BETAS = [0.4, 1.7, 3.0, 4.3, 5.6]


def generar_datos():
    rayos = []
    for giro in GIROS:
        for r, inclinacion in RADIOS_INCLINACIONES:
            for alfa in ALFAS:
                for beta in BETAS:
                    n = [
                        -math.cos(alfa),
                        math.sin(alfa) * math.cos(beta),
                        math.sin(alfa) * math.sin(beta),
                    ]
                    resultado = trazar_rayo(giro, r, inclinacion, n)
                    rayos.append(
                        {
                            "giro": giro,
                            "r": r,
                            "inclinacion": inclinacion,
                            "n": n,
                            "cae": resultado["cae"],
                            "d": resultado["d"],
                        }
                    )
    return {"version": 1, "rayos": rayos}


def main():
    datos = generar_datos()
    salida = Path(__file__).resolve().parent.parent / "pruebas" / "referencia-kerr.json"
    salida.parent.mkdir(parents=True, exist_ok=True)
    with salida.open("w", encoding="utf-8") as fichero:
        json.dump(datos, fichero, indent=2, ensure_ascii=False)
        fichero.write("\n")


if __name__ == "__main__":
    main()
