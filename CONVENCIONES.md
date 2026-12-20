# Convenciones

Contrato común de Python, JS y GLSL. Solo lo cambia Claude Code. Aquí se fijan nombres y signos; las derivaciones están en `fisica/`.

## Unidades y nombres
- G = c = M = 1. Distancias en masas del agujero negro. Ángulos en radianes en el código; en grados solo en la interfaz.
- Código en español y sin tildes ni eñes: `camelCase` en JS y GLSL, `snake_case` en Python y en los *uniforms*.
- Símbolos: `r` radio, `u` = 1/r, `b` parámetro de impacto, `phi` ángulo **dentro del plano del rayo**, `du` = du/dφ. El ángulo de la cámara alrededor del eje se llama siempre `acimut`, para no confundirlo con `phi`.

## Ejes del mundo
- Sistema cartesiano dextrógiro con el agujero negro en el origen.
- El disco está en el plano z = 0 y su eje es +z (arriba).
- El disco gira en sentido antihorario visto desde +z. Con la cámara por encima o en el plano, el lado **izquierdo** de la imagen se acerca y es el brillante.

## Cámara
Observador quieto que mira siempre al centro. Posición: `r` > 2, `inclinacion` i (0 = sobre el eje +z, π/2 = de canto) y `acimut` a.

```
radial   = ( sin i cos a,  sin i sin a,  cos i)     posición = r · radial
adelante = −radial
derecha  = (−sin a,        cos a,        0    )
arriba   = (−cos i cos a, −cos i sin a,  sin i)
```

Se cumple derecha = adelante × arriba, y la base está bien definida también en i = 0.

## Del píxel a la dirección
Origen del píxel abajo a la izquierda, como `gl_FragCoord`, cuyos centros ya están en semienteros. `fov` es el ángulo **vertical** total.

```
x = (2·px/ancho − 1) · (ancho/alto) · tan(fov/2)
y = (2·py/alto  − 1) · tan(fov/2)
n = normalizar(adelante + x·derecha + y·arriba)
```

- `n` es la dirección en que **mira** el píxel, en la base local del observador. El rayo se integra hacia atrás en el tiempo siguiendo `n`.
- `alfa` es el ángulo entre `n` y `adelante`: 0 mira al centro y π hacia fuera.
- Plano del rayo: `e1 = radial` y `e2` = la parte de `n` perpendicular a `radial`, normalizada. Posición: r(φ)·(cos φ·e1 + sin φ·e2), con φ = 0 en la cámara y creciente.

## Rayos
- El estado es `(u, du)` y la variable independiente, φ.
- **Rayo de referencia:** viene del infinito, con u(0) = 0 y du(0) = 1/b, b > 0.
- **Captura:** r ≤ 2,0001. **Escape:** u vuelve a 0; el φ final se interpola en u = 0.
- **Desviación:** Δφ = φ_final − π, positiva hacia el agujero y sin reducir a [0, 2π): los rayos que dan vueltas superan 2π.
- El paso, su adaptación, el máximo de pasos y el algoritmo exacto están en `fisica/05-integracion.md`.

## `pruebas/referencia.json`
```json
{
  "version": 1,
  "rayos": [
    {"b": 4.0, "cae": true, "desviacion": null, "r_min": null},
    {"b": 10.0, "cae": false, "desviacion": 0.5904, "r_min": 8.7889}
  ]
}
```
Los números del ejemplo están redondeados; el fichero real lleva la precisión completa. Si el rayo cae, `desviacion` y `r_min` son `null`.

## Firmas
| Python (`referencia/integrador.py`) | JS (`web/js/fisica.js`) | Devuelve |
|---|---|---|
| `derivadas(u, du)` | `derivadas(u, du)` | `(du, d2u)` / `[du, d2u]` |
| `paso_rk4(u, du, h)` | `pasoRK4(u, du, h)` | estado siguiente |
| `trazar_rayo(u0, du0, h_max=0.002)` | `trazarRayo(u0, du0, hMax = 0.002)` | `cae`, `phi_final` / `phiFinal`, `r_min` / `rMin` y `puntos` (lista de `[phi, u]`) |
| `desviacion(b)` | `desviacion(b)` | `cae`, `desviacion`, `r_min` / `rMin` |

En GLSL se usan los nombres de JS.

Cámara (`fisica/04`), solo en JS y GLSL:

| Función | Fichero JS | Devuelve |
|---|---|---|
| `baseCamara(inclinacion, acimut)` | `web/js/camara.js` | `radial`, `adelante`, `derecha`, `arriba` |
| `direccionPixel(px, py, ancho, alto, fov, base)` | `web/js/camara.js` | `n` |
| `iniciarRayo(r, n, radial)` | `web/js/fisica.js` | `u0`, `du0`, `e2`, `cosA`, `sinA` |
| `direccionCielo(phiFinal, radial, e2)` | `web/js/fisica.js` | `d` |

Disco (`fisica/06`, `fisica/07`, `fisica/08` y `fisica/10`), solo en GLSL:

| Función | Fichero | Devuelve |
|---|---|---|
| `float temperaturaGas(float r)` | `web/shaders/disco.glsl` | T/T_max, de la tabla de `kerr.js` |
| `float factorG(float r, float xi)` | `web/shaders/rayo.frag` | g, según los interruptores |
| `vec3 colorTemperatura(float kelvin)` | `web/shaders/color.glsl` | RGB lineal con luminancia 1 |

Agujero en rotación (`fisica/09`). `giro` es a, entre 0 y 0,99:

| Python (`referencia/kerr.py`) | Devuelve |
|---|---|
| `iniciar_rayo(giro, r, inclinacion, n)` | `xi`, `eta` y `estado`: la lista `[u, du, nx, ny, nz, dnx, dny, dnz, arrastre]` |
| `derivadas(estado, giro, xi, eta)` | lista con las 9 derivadas |
| `trazar_rayo(giro, r, inclinacion, n, h_max=0.002)` | `cae`, `d` (lista o `None`), `xi`, `eta` y `pasos` |

En JS (`web/js/kerr.js`): `iniciarRayoKerr`, `derivadasKerr`, `trazarRayoKerr(giro, r, inclinacion, n, hMax = 0.002)`, `direccionLocal(px, py, ancho, alto, fov, base)`, `radioIsco(giro)`, `velocidadAngular(r, giro)`, `flujoKerr(r, giro)` y `tablaTemperatura(giro, rExt)`.

Aquí `n` son las componentes locales (hacia fuera, derecha, arriba) de la dirección en que se mira.

## *Uniforms*
| Nombre | Tipo | Significado |
|---|---|---|
| `u_resolucion` | `vec2` | tamaño interno de dibujo, en píxeles |
| `u_camara_r` | `float` | radio de la cámara |
| `u_camara_inclinacion` | `float` | inclinación |
| `u_camara_acimut` | `float` | acimut |
| `u_fov` | `float` | ángulo de visión vertical |
| `u_pasos_max` | `int` | máximo de pasos por rayo |
| `u_ver_cielo` | `bool` | estrellas |
| `u_ver_rejilla` | `bool` | rejilla de coordenadas del cielo |
| `u_ver_disco` | `bool` | disco (fase 3) |
| `u_disco_r_int`, `u_disco_r_ext` | `float` | bordes del disco: el interior sale del giro (6 sin giro) y el exterior es 20 |
| `u_doppler`, `u_corrimiento_grav` | `bool` | efectos por separado (fase 3) |
| `u_temperatura` | `float` | T_max del disco en kelvin; por defecto, 4500 |
| `u_exposicion` | `float` | brillo final |
| `u_giro` | `float` | giro del agujero, a; por defecto, 0 |
| `u_gas` | `sampler2D` | textura de remolinos de `web/js/gas.js` |
| `u_brillo` | `sampler2D` | tabla T/T_max del disco, de `web/js/kerr.js` |
| `u_fase` | `float` | capas de remolinos renovadas desde el principio |
| `u_periodo` | `float` | duración de cada capa, en masas |
| `u_semilla` | `float` | número de muestra; desplaza las muestras dentro del gas |
| `u_desvio` | `vec2` | desplazamiento dentro del píxel, de −0,5 a 0,5 |

## De la luz a la pantalla
`rayo.frag` escribe luz **lineal y sin comprimir** en una imagen RGBA16F, donde se promedian los fotogramas. `final.frag` la comprime, aplica la gamma y la lleva a la pantalla.
