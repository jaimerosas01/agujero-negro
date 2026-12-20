# Simulador de un agujero negro

[![Pruebas](https://github.com/jaimerosas01/agujero-negro/actions/workflows/pruebas.yml/badge.svg)](https://github.com/jaimerosas01/agujero-negro/actions/workflows/pruebas.yml)

[![Agujero negro con su disco de acreción, visto casi de canto](imagenes/simulador.jpg)](https://jaimerosas01.github.io/agujero-negro/simulador.html)

Simulador web de un agujero negro con giro ajustable. Para cada píxel calcula el camino de un rayo de luz por el espacio-tiempo curvo, en tiempo real y en la tarjeta gráfica.

**[Abrir el simulador](https://jaimerosas01.github.io/agujero-negro/simulador.html)** · [Vista 2D](https://jaimerosas01.github.io/agujero-negro/) · [Cómo funciona](https://jaimerosas01.github.io/agujero-negro/como-funciona.html)

## Qué se puede hacer

- Girar alrededor del agujero y acercarse hasta la esfera de fotones, con ratón, pantalla táctil o teclado.
- Elegir el giro del agujero, hasta 0,99, y ver cómo cambia la sombra y se acerca el borde del disco.
- Ver la sombra, el disco de acreción con sus imágenes secundarias y el cielo deformado.
- Encender y apagar el efecto Doppler y el corrimiento gravitatorio.
- Compartir una vista con un enlace.

## Probarlo en tu equipo

Hace falta Python 3 y un navegador con WebGL2. No hay nada que instalar ni compilar.

```bash
git clone https://github.com/jaimerosas01/agujero-negro.git
cd agujero-negro
python3 -m http.server -d web 8000
```

Después, abre <http://127.0.0.1:8000/simulador.html>.

## Pruebas

```bash
python3 -m unittest discover -s referencia
node --test "web/js/*.test.js"
```

La referencia en Python se comprueba con resultados exactos, el código de JavaScript con la referencia, y el shader con JavaScript en el [comparador CPU/GPU](https://jaimerosas01.github.io/agujero-negro/pruebas/comparador.html).

## Qué hay en cada carpeta

| Carpeta | Contenido |
|---|---|
| [`fisica/`](fisica/) | El cuaderno: todas las ecuaciones, deducidas paso a paso |
| [`referencia/`](referencia/) | Integrador de referencia en Python y sus tests |
| [`web/`](web/) | La web: HTML, módulos de JavaScript y shaders, sin librerías |
| [`pruebas/`](pruebas/) | Valores de referencia |

Se usan unidades geométricas, G = c = M = 1; sin giro, el horizonte está en r = 2. El resto de convenciones está en [`CONVENCIONES.md`](CONVENCIONES.md).

## Simplificaciones

El giro del agujero se puede elegir hasta 0,99 y el disco gira siempre en el mismo sentido. El gas tiene grosor y deja pasar algo de luz; su velocidad y su brillo medio salen de las ecuaciones, pero los remolinos, el grosor y la opacidad son decorativos: no se simula el gas. La temperatura está elegida para que se aprecien los colores. La lista completa está en [Cómo funciona](https://jaimerosas01.github.io/agujero-negro/como-funciona.html).

## Cómo se ha hecho

Es un proyecto de Jaime Rosas, programado con varios agentes de IA (Claude Code, GitHub Copilot y OpenCode). El plan está en [`PLAN.md`](PLAN.md) y el reparto, con las revisiones, en [`TAREAS.md`](TAREAS.md).
