"""Genera pruebas/referencia.json con los rayos de referencia."""

import json
from pathlib import Path

from integrador import desviacion

VALORES_B = [
    0.01,
    0.5,
    1.0,
    2.0,
    3.0,
    4.0,
    5.0,
    5.19,
    5.2,
    5.3,
    5.5,
    6.0,
    7.0,
    8.0,
    10.0,
    15.0,
    20.0,
    50.0,
    100.0,
    300.0,
    1000.0,
]


def main():
    rayos = []
    for b in VALORES_B:
        resultado = desviacion(b)
        rayos.append(
            {
                "b": b,
                "cae": resultado["cae"],
                "desviacion": resultado["desviacion"],
                "r_min": resultado["r_min"],
            }
        )

    datos = {"version": 1, "rayos": rayos}
    salida = Path(__file__).resolve().parent.parent / "pruebas" / "referencia.json"
    salida.parent.mkdir(parents=True, exist_ok=True)
    with salida.open("w", encoding="utf-8") as fichero:
        json.dump(datos, fichero, indent=2, ensure_ascii=False)
        fichero.write("\n")


if __name__ == "__main__":
    main()
