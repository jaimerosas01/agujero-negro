"""Graficos de rayos de luz en Schwarzschild para la referencia."""

from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

from integrador import trazar_rayo


def main():
    fig, ax = plt.subplots(figsize=(7, 7))

    # Rayos con b de 2 a 10 en pasos de 0,5.
    for b in np.arange(2.0, 10.0 + 0.25, 0.5):
        resultado = trazar_rayo(0.0, 1.0 / b)
        puntos = np.array(resultado["puntos"], dtype=float)
        phi = puntos[:, 0]
        u = puntos[:, 1]

        # Saltar los puntos con u = 0 (inicio en el infinito y escape).
        valido = u != 0.0
        phi = phi[valido]
        u = u[valido]

        x = np.cos(phi) / u
        y = np.sin(phi) / u
        ax.plot(x, y, linewidth=0.8)

    # Horizonte de sucesos r = 2.
    angulo = np.linspace(0.0, 2.0 * np.pi, 400)
    ax.plot(2.0 * np.cos(angulo), 2.0 * np.sin(angulo), color="black", linewidth=1.5)

    # Esfera de fotones r = 3, discontinua.
    ax.plot(
        3.0 * np.cos(angulo),
        3.0 * np.sin(angulo),
        color="black",
        linewidth=1.0,
        linestyle="--",
    )

    ax.set_xlim(-15.0, 15.0)
    ax.set_ylim(-15.0, 15.0)
    ax.set_aspect("equal")
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.set_title("Rayos de luz en Schwarzschild (G = c = M = 1)")

    salida = Path(__file__).with_name("rayos.png")
    fig.savefig(salida, dpi=150, bbox_inches="tight")
    plt.close(fig)


if __name__ == "__main__":
    main()
