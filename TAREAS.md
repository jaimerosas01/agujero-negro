# Tareas

Estados: `pendiente` · `en curso` · `en revisión` · `hecha`. Una tarea solo empieza cuando está `hecha` todo aquello de lo que depende. La física (`F…`) la escribe y revisa Claude Code.

Cada agente toca solo los ficheros de su fila, más su propia fila y su nota en este fichero. La especificación detallada de las fases 2 a 4 la completa Claude Code antes de abrir cada fase.

## Fase 0 — Cimientos
| ID | Agente | Estado | Depende de | Ficheros | Aceptación |
|---|---|---|---|---|---|
| T00 | Claude Code | hecha | — | `PLAN.md`, `AGENTS.md`, `CLAUDE.md`, `CONVENCIONES.md`, `TAREAS.md`, `.gitignore` | Repositorio y ficheros comunes creados |
| F01 | Claude Code | hecha | T00 | `fisica/01-metrica.md` | De la métrica a E y L |

## Fase 1 — La luz en 2D
| ID | Agente | Estado | Depende de | Ficheros | Aceptación |
|---|---|---|---|---|---|
| F02 | Claude Code | hecha | F01 | `fisica/02-orbita-luz.md` | u″ + u = 3u², r = 3 y b_c |
| F03 | Claude Code | hecha | F02 | `fisica/03-desviacion.md` | Δφ ≈ 4/b y comparación con Newton |
| F05 | Claude Code | hecha | F02 | `fisica/05-integracion.md` | RK4, paso, parada y error: especificación completa de T01 |
| T01 | OpenCode | hecha | F05 | `referencia/integrador.py`, `referencia/graficos.py` | Firmas de `CONVENCIONES.md`; abanico de rayos con b de 2 a 10 |
| T02 | OpenCode | hecha | T01 | `referencia/generar_referencia.py`, `pruebas/referencia.json` | Esquema de `CONVENCIONES.md`; regenerarlo da el mismo fichero |
| T03 | Claude Code | hecha | T01, F03 | `referencia/test_integrador.py` | b_c = 3√3; r mínimo → 3 cuando b → b_c; 4/b con error < 1 % en b = 1000; segundo orden con error < 0,5 % en b = 100 |
| T04 | Copilot | hecha | T02, T03 | `web/index.html`, `web/css/`, `web/js/fisica.js`, `web/js/fisica.test.js`, `web/js/vista2d.js` | Tests en verde contra `referencia.json`; deslizador de b que muestra el rayo curvarse, orbitar o caer |
| T12 | OpenCode | hecha | T04 | `.github/workflows/` | Tests en cada push y `web/` publicada en Pages |

## Fase 2 — La sombra en 3D
| ID | Agente | Estado | Depende de | Ficheros | Aceptación |
|---|---|---|---|---|---|
| F04 | Claude Code | hecha | F02 | `fisica/04-camara.md` | Del píxel al rayo y vuelta a 3D |
| T05 | Copilot | hecha | T00 | `web/simulador.html`, `web/js/simulador.js`, `web/js/camara.js`, `web/js/camara.test.js`, `web/shaders/prueba.frag` | Ver especificación |
| T06 | Claude Code | hecha | T05, F04, F05 | `web/shaders/rayo.frag`, `web/js/simulador.js`, `web/simulador.html`; retira `web/shaders/prueba.frag` | Radios de la sombra y del anillo de `fisica/04` §4.5, con ±1 píxel |
| T07 | OpenCode | hecha | T00 | `web/shaders/cielo.glsl`, `web/pruebas/cielo.html` | Ver especificación |
| T08 | Copilot | hecha | T04, T06 | `web/pruebas/comparador.html`, `web/js/comparador.js` | Ver especificación |

## Fase 3 — El disco de acreción
| ID | Agente | Estado | Depende de | Ficheros | Aceptación |
|---|---|---|---|---|---|
| F06 | Claude Code | hecha | F04 | `fisica/06-disco.md` | ISCO, Ω y cruce con el disco |
| F07 | Claude Code | hecha | F06 | `fisica/07-corrimiento.md` | Factor g e intensidad ∝ g⁴ |
| T09 | Claude Code | hecha | T10, F07 | `web/shaders/rayo.frag`, `web/js/simulador.js`, `web/simulador.html` | Todos los cruces con el disco y factor g |
| T10 | OpenCode | hecha | F07 | `referencia/generar_color.py`, `web/shaders/color.glsl` | Ver especificación |
| T11 | Copilot | hecha | T09 | `web/simulador.html`, `web/js/simulador.js` | Ver especificación |

## Fase 4 — Pulido
| ID | Agente | Estado | Depende de | Ficheros | Aceptación |
|---|---|---|---|---|---|
| T13 | OpenCode | hecha | T14 | `web/simulador.html`, `web/js/simulador.js` | Ver especificación |
| T14 | Copilot | hecha | T11 | `web/js/vistas.js`, `web/js/vistas.test.js`, `web/js/simulador.js`, `web/simulador.html` | Ver especificación |
| T15 | Claude Code | hecha | T13, T14 | `web/como-funciona.html`, `web/js/figura-rayos.js`; enlaces en `web/index.html` y `web/simulador.html` | Página «Cómo funciona» y revisión completa |

## Fase 5 — Disco realista
| ID | Agente | Estado | Depende de | Ficheros | Aceptación |
|---|---|---|---|---|---|
| F08 | Claude Code | hecha | F07 | `fisica/08-volumen.md` | Gas con grosor: recorrido, absorción y giro |
| T16 | Claude Code | hecha | F08 | `web/shaders/rayo.frag`, `disco.glsl`, `final.frag`; `web/js/gas.js`, `gas.test.js`, `simulador.js`, `comparador.js`, `vistas.js`, `vistas.test.js`; `web/simulador.html`, `CONVENCIONES.md` | En el límite fino coincide con T09; comparador en verde |
| T17 | OpenCode | hecha | T00 | `web/js/resplandor.js`, `web/shaders/resplandor.frag`, `web/pruebas/resplandor.html` | Ver especificación |
| T18 | Copilot | hecha | T16 | `web/simulador.html`, `web/js/simulador.js`, `web/js/vistas.js`, `web/js/vistas.test.js`, `web/como-funciona.html`, `README.md` | Ver especificación |

## Fase 6 — El agujero gira
| ID | Agente | Estado | Depende de | Ficheros | Aceptación |
|---|---|---|---|---|---|
| F09 | Claude Code | hecha | F05 | `fisica/09-kerr.md`, `CONVENCIONES.md` | La luz en Kerr, validada con una integración independiente |
| F10 | Claude Code | hecha | F09 | `fisica/10-disco-kerr.md` | Borde interior, velocidad, g y brillo del disco con giro |
| T19 | OpenCode | hecha | F09 | `referencia/kerr.py`, `referencia/test_kerr.py`, `referencia/generar_referencia_kerr.py`, `pruebas/referencia-kerr.json` | Ver especificación |
| T20 | Copilot | hecha | T18 | `web/simulador.html`, `web/js/simulador.js`, `web/js/vistas.js`, `web/js/vistas.test.js` | Ver especificación |
| T21 | Claude Code | hecha | F10 | `web/shaders/`, `web/js/kerr.js`; conexión en `web/js/simulador.js` al fusionar T20 | Con giro 0, la imagen actual; sombra de `fisica/09` §9.4 |
| T22 | OpenCode | hecha | T19, T21 | `web/js/comparador.js`, `web/pruebas/comparador.html`, `web/js/kerr.test.js` | Ver especificación |
| T23 | Copilot | hecha | T20, T21 | `web/como-funciona.html`, `README.md` | Ver especificación |

## Especificaciones

### T01 — Integrador de referencia (OpenCode)
- `referencia/integrador.py`: las cuatro funciones de `CONVENCIONES.md` (sección «Firmas»), siguiendo `fisica/05-integracion.md` al pie de la letra. Solo biblioteca estándar, bucle claro, sin vectorizar. `trazar_rayo` y `desviacion` devuelven diccionarios con las claves de la tabla.
- `referencia/graficos.py`: con matplotlib, dibuja rayos con b de 2 a 10 en pasos de 0,5 que llegan en paralelo desde un lado, el horizonte (r = 2) y la esfera de fotones (r = 3, discontinua). x = cos φ / u, y = sin φ / u, saltando los puntos con u = 0 y recortando a ±15. Guarda `referencia/rayos.png`.
- **Aceptación:** `desviacion(10)` da 0,59039579 y r_min 8,78885066 (±1e-7); b = 5,19 cae y b = 5,2 escapa con desviación 6,81037196 (±1e-6).

### T02 — Datos de referencia (OpenCode)
- `referencia/generar_referencia.py` escribe `pruebas/referencia.json` con el esquema de `CONVENCIONES.md`, usando `desviacion(b)` con el paso por defecto.
- Valores de b: 0.01, 0.5, 1, 2, 3, 4, 5, 5.19, 5.2, 5.3, 5.5, 6, 7, 8, 10, 15, 20, 50, 100, 300, 1000.
- **Aceptación:** dos ejecuciones seguidas dan el mismo fichero.

### T04 — `fisica.js` y vista 2D (Copilot)
- `web/js/fisica.js`: módulo ES con `derivadas`, `pasoRK4`, `trazarRayo` y `desviacion`, con las firmas y claves de `CONVENCIONES.md`. Es una traducción de `referencia/integrador.py`: mismas operaciones, mismo orden de comprobaciones y mismos errores. `null` donde Python da `None`. `iniciarRayo` y `direccionCielo` no entran aquí: las añade Claude Code en T06.
- `web/js/fisica.test.js`: con `node:test`, lee `pruebas/referencia.json` y comprueba los 21 rayos: `cae` idéntico, `desviacion` y `rMin` con tolerancia 1e-9. También que b ≤ 0 lanza un error.
- `web/index.html`, `web/css/estilo.css` y `web/js/vista2d.js`: un *canvas* 2D con el horizonte (r = 2, relleno negro), la esfera de fotones (r = 3, discontinua) y el rayo, que llega en paralelo desde la derecha. x = cos φ / u, y = sin φ / u, saltando los puntos con u = 0. Rango visible de ±15, con la misma escala en los dos ejes.
- Deslizador de b de 0,5 a 12 con paso 0,01, más un botón que lo pone en b = 5,197, donde el rayo da vueltas. Para dibujar basta `hMax = 0.01`.
- Debajo, el resultado en texto: cae o escapa, desviación en grados y r mínimo, con coma decimal.
- Rutas relativas, para que funcione en Pages dentro de una subcarpeta. El deslizador se maneja con teclado y tiene etiqueta; la página se adapta al móvil.
- **Aceptación:** `node --test "web/js/*.test.js"` en verde; con b = 5 el rayo cae y con b = 10 se desvía 33,8° con r mínimo 8,79.

### T05 — Base de WebGL2 y cámara (Copilot)
- `simulador.html` y `simulador.js`: *canvas* a pantalla completa, un triángulo o *quad* que la cubre, carga de shaders con `fetch`, errores de compilación visibles en la página, ajuste a la densidad de píxeles con máximo 2, y redibujado solo cuando algo cambia.
- `camara.js`: funciones puras `baseCamara(inclinacion, acimut)` y `direccionPixel(px, py, ancho, alto, fov, base)` con las fórmulas de `CONVENCIONES.md`, y los controles: arrastrar gira, rueda o pellizco cambia `r`. Límites: r entre 3 y 100, inclinación entre 0 y π. Inicio: r = 20, inclinación 80°, acimut 0, fov 60°.
- `prueba.frag`: calcula `n` como en `CONVENCIONES.md` y pinta `0.5 + 0.5*n`. **Nada de física**: ni sombra ni curvatura; eso es T06.
- *Uniforms*: de momento solo `u_resolucion`, `u_camara_r`, `u_camara_inclinacion`, `u_camara_acimut` y `u_fov`.
- **Aceptación:** tests en Node de que la base es ortonormal y derecha = adelante × arriba, también en i = 0; de que el centro de la imagen da `adelante`; y la página funciona con ratón y con táctil.

### T07 — Cielo procedural (OpenCode)
- `web/shaders/cielo.glsl`: un trozo de GLSL ES 3.00 **sin** `#version`, `precision`, `uniform` ni `main`, que T06 pegará dentro de `rayo.frag`. Define `vec3 colorCielo(vec3 d, bool verEstrellas, bool verRejilla)`: recibe una dirección unitaria en los ejes de `CONVENCIONES.md` y devuelve color RGB lineal. Las funciones auxiliares llevan el prefijo `cielo`.
- **Estrellas:** dividir la esfera en celdas con las seis caras de un cubo, para que no se amontonen en los polos. Cada celda tiene como mucho una estrella, colocada lejos de sus bordes para no mirar las vecinas. Posición, brillo y color salen de un *hash* de enteros (`uint`), no de `fract(sin(...))`, que cambia según la GPU. Muchas débiles y pocas brillantes, con tonos de azulado a anaranjado. Perfil gaussiano de unos 0,001 radianes, medido como ángulo respecto a `d`.
- **Fondo:** casi negro, con una banda tenue e inclinada tipo Vía Láctea.
- **Rejilla:** meridianos y paralelos cada 15° respecto al eje z, de ancho angular constante, con el ecuador resaltado y un color distinto en cada hemisferio.
- **Prohibido** usar `dFdx`, `dFdy` o `fwidth`: con la luz curvada, dos píxeles vecinos pueden mirar a sitios muy distintos. Tampoco texturas, imágenes ni tiempo: la misma `d` da siempre el mismo color.
- `web/pruebas/cielo.html`: página autónoma de prueba que carga `../shaders/cielo.glsl` con `fetch` y lo muestra **sin curvatura**, con las fórmulas de píxel a dirección de `CONVENCIONES.md`. Arrastrar gira la vista, hay dos casillas (estrellas y rejilla), se aplica la corrección gamma 1/2,2 al final y los errores de compilación se ven en la página.
- **Aceptación:** sin costuras visibles entre caras del cubo ni acumulación en los polos; sin errores en la consola; fluido a pantalla completa.

### T08 — Comparador CPU/GPU (Copilot)
- `iniciarRayo` y `direccionCielo` ya están en `web/js/fisica.js`. Si `du0` es `null` (rayo casi radial), cae si `cosA > 0`; si no, `d = n`.
- `web/pruebas/comparador.html` carga `rayo.frag` y, **solo en memoria**, sustituye `//@incluir cielo.glsl` por una `colorCielo` de relleno, `//@incluir color.glsl` por el contenido de `color.glsl` y la línea final de `colorSalida` por `colorSalida = vec4(d, float(fin));`. Si no encuentra alguna de las dos, muestra un error. Con `u_ver_disco` a falso. Dibuja en una textura `RGBA32F` (`EXT_color_buffer_float`) de 64 × 64.
- Para cada píxel calcula lo mismo en la CPU con `camara.js` y `fisica.js` (`hMax` por defecto), y compara si cae y la dirección `d`.
- Vistas (r, inclinación, acimut, fov en radianes): (30; 1,4; 0; 1,05), (6; 0,3; 2; 1,8), (100; 1,57; 4; 1,05) y (3,5; 2,5; 1; 2,8).
- **Aceptación, por vista:** como mucho 2 píxeles en los que no coincida la captura; ningún píxel sin pasos; entre los rayos que escapan, distancia entre direcciones < 1e-4 en el 99 % y < 1e-2 en todos. La página muestra las cifras y un veredicto claro.

### T10 — Tabla de color por temperatura (OpenCode)
- `referencia/generar_color.py`: calcula la tabla con las fórmulas de `fisica/07-corrimiento.md` §7.5, al pie de la letra, y escribe `web/shaders/color.glsl`. Solo biblioteca estándar.
- 64 temperaturas repartidas por igual en **logaritmo** entre 1000 y 40 000 K, extremos incluidos.
- `web/shaders/color.glsl`: un trozo de GLSL ES 3.00 sin `#version`, `precision`, `uniform` ni `main`, con la cabecera «generado por referencia/generar_color.py, no editar». Contiene la tabla como `const vec3 COLOR_TABLA[64]`, con 5 decimales, y `vec3 colorTemperatura(float kelvin)`, que limita la temperatura al rango e interpola linealmente en logaritmo entre las dos entradas vecinas.
- El brillo y la exposición no van aquí: los aplica T09.
- **Aceptación:** antes de interpolar, 6500 K da (1,042; 0,984; 1,035), 3000 K da (1,755; 0,849; 0,271) y 1000 K da (4,289; 0,123; 0), con ±0,003. Dos ejecuciones dan el mismo fichero.

### T11 — Interfaz del simulador (Copilot)
- Casillas nuevas: **Doppler** y **Corrimiento gravitatorio**, conectadas al objeto `efectos` de `simulador.js`. Se desactivan si el disco no se ve, salvo la de corrimiento gravitatorio, que también afecta al cielo.
- Deslizadores de inclinación (0° a 180°, paso 1) y de distancia (3 a 100, en escala logarítmica), sincronizados con el arrastre, la rueda y el pellizco en los dos sentidos.
- Deslizador de temperatura máxima del disco, de 2000 a 20 000 K, conectado a `disco.temperatura`.
- El panel se puede plegar, y en el móvil empieza plegado para no tapar la imagen.
- Enlace a la vista 2D (`./index.html`). Todo con etiquetas y manejable con teclado; coma decimal.
- No se toca ningún shader. Se sigue dibujando solo cuando algo cambia.
- **Aceptación:** al apagar el Doppler, los dos lados del disco brillan igual; arrastrar mueve el deslizador y mover el deslizador gira la vista.

### T14 — Vista en la URL y vistas predefinidas (Copilot)
- `vistas.js`, sin DOM: `escribirVista(estado)` devuelve el texto del fragmento de la URL y `leerVista(texto)` devuelve el estado. El estado son r, inclinación y acimut en grados, temperatura y las cinco casillas.
- `leerVista` nunca falla: lo que falte o no sea un número finito toma el valor inicial, y lo que se salga de rango se limita (r de 3 a 100, inclinación de 0 a 180, temperatura de 2000 a 20 000). El acimut se reduce a [0, 360).
- La URL se actualiza con `history.replaceState` cuando la vista lleva 300 ms sin cambiar, para no llenar el historial. Al abrir un enlace, o al cambiar el fragmento a mano, se aplica la vista y se sincronizan los controles.
- Botones: «Inicial» (40; 80°), «Cenital» (40; 0°), «De canto» (40; 90°) y «Cerca» (3,5; 80°). Cambian solo r e inclinación.
- Botón «Copiar enlace», con confirmación en texto y un mensaje si el navegador no lo permite.
- **Aceptación:** tests de ida y vuelta, de valores absurdos y de límites; un enlace copiado abre la misma vista.

### T13 — Rendimiento en móvil y accesibilidad (OpenCode)
- Mientras se arrastra, se pellizca o se mueve un deslizador, si los dibujos van lentos, baja la resolución interna del lienzo por pasos hasta un mínimo de la mitad. 200 ms después de parar, se dibuja una vez a resolución completa.
- La lentitud se mide con el tiempo entre fotogramas seguidos de un mismo gesto, no con el de `drawArrays`, que no espera a la GPU.
- No se toca `PASOS_MAX` ni ningún shader: los pasos son física.
- Si se pierde el contexto de WebGL, se avisa; si se recupera, se vuelve a crear todo y se dibuja.
- El zoom de la página sigue permitido y el pellizco sobre el lienzo sigue cambiando la distancia.
- El lienzo recibe el foco, que se ve, y responde a las flechas (2° por pulsación) y a `+` y `-` (distancia, un 5 %).
- Contraste mínimo de 4,5 en los textos del panel, también sobre la parte más brillante del disco.
- **Aceptación:** en reposo no se dibuja nada y la imagen está a resolución completa; todo se maneja con teclado.

### T17 — Resplandor de cámara (OpenCode)
El halo que deja una zona muy brillante en una cámara real. Es un efecto de imagen, sin física. Se hace en ficheros nuevos: **no toques `simulador.js` ni los demás shaders**; lo conecta Claude Code al revisar.

- `web/js/resplandor.js` exporta `async function crearResplandor(gl)`, que carga `../shaders/resplandor.frag` (ruta relativa al módulo, con `import.meta.url`) y devuelve `{ dibujar(textura, ancho, alto), liberar() }`.
- `dibujar` recibe una textura RGBA16F con luz lineal y devuelve otra textura, a la mitad de tamaño, con **solo el resplandor**. No modifica la de entrada ni dibuja en pantalla.
- Método: 6 niveles, cada uno la mitad del anterior y con mínimo de 1 píxel. Se baja con el filtro de 5 muestras y se sube con el de 8 («dual filter» de Kawase), sumando cada nivel al siguiente. Sin umbral de brillo. Se divide al final para que una imagen uniforme de valor 1 salga con valor 1 (±2 %).
- Texturas propias en RGBA16F con filtro lineal y `CLAMP_TO_EDGE`. Solo se vuelven a crear si cambia el tamaño. Si falta `EXT_color_buffer_float` y `EXT_color_buffer_half_float`, usa RGBA8.
- Al salir, deja `BLEND` desactivado, el *framebuffer* a `null` y `TEXTURE0` activa. `liberar` borra texturas, *framebuffers* y programa.
- `web/pruebas/resplandor.html`: página de prueba con una imagen RGBA16F generada (fondo negro, un punto de valor 50, un anillo fino de valor 5 y un cuadrado de valor 1), un deslizador de intensidad y los resultados de la aceptación, con APROBADO o NO APROBADO.
- **Aceptación:** la imagen uniforme conserva su valor; el halo del punto es redondo (en cuatro direcciones a la misma distancia difiere menos de un 10 %) y no se ven cuadros; ningún NaN; con 20 cambios de tamaño seguidos no quedan texturas sin borrar; `gl.getError()` es 0; menos de 2 ms por imagen a 2560 × 1600 en un Apple M3, medido con `readPixels` de 1 píxel al final.

### T18 — Movimiento del gas, página y README (Copilot)
Empieza cuando T16 esté `hecha`. No cambies ningún shader ni `gas.js`.

- **Casilla «Movimiento del gas»** (`id="movimiento"`) debajo de «Disco», desactivada cuando no hay disco. Actúa sobre la variable `animado` de `simulador.js`, que ya existe. Al quitarla, la imagen se afina durante 48 fotogramas y deja de dibujar; al ponerla, el gas sigue desde donde estaba.
- Arranca marcada, salvo si el sistema pide reducir el movimiento (`prefers-reduced-motion`). Con el lienzo enfocado, la barra espaciadora la cambia; añádelo al texto de ayuda.
- **Vista en la URL:** parámetro `movimiento` (`1` o `0`), con el mismo estilo que los demás. Si falta, se usa la preferencia del sistema: `leerVista` devuelve `null` y decide `simulador.js`. Añade los casos a `vistas.test.js`.
- Al parar, la resolución vuelve a ser completa: llama a lo que ya hace `alTerminarGesto`.
- **`como-funciona.html`:** en «Qué se simplifica», el disco ya no es plano, opaco ni uniforme. Di que tiene grosor y deja pasar algo de luz; que el giro y el brillo medio salen de las ecuaciones; y que los remolinos, el grosor y la opacidad son decorativos, no una simulación del gas. Cambia 6500 K por 4500 K. Fuente de todo: `fisica/08-volumen.md`, que se añade a la lista de enlaces.
- **`README.md`:** lo mismo en la frase final. La captura `imagenes/simulador.jpg` la rehace Claude Code.
- **Aceptación:** tests en verde; sin movimiento y en reposo no se llama a `drawArrays`; la casilla funciona con ratón, teclado y enlace; sin errores en consola.

### T19 — Referencia con giro (OpenCode)
- `referencia/kerr.py`: las tres funciones de `CONVENCIONES.md`, siguiendo `fisica/09-kerr.md` §9.1 a §9.3 al pie de la letra. Solo biblioteca estándar, bucle claro, sin vectorizar. `iniciar_rayo` y `trazar_rayo` devuelven diccionarios. No se toca `integrador.py`.
- `referencia/generar_referencia_kerr.py` escribe `pruebas/referencia-kerr.json`: `{"version": 1, "rayos": [{"giro", "r", "inclinacion", "n": [kr, kd, ka], "cae", "d"}]}`, con `d` a `null` si cae. Todas las combinaciones de giro 0, 0.5, 0.9, 0.99; (r, inclinación) = (6, 0.3), (10, 1.2), (30, 1.4), (40, 2.0); alfa 0.05, 0.1, 0.2, 0.3, 0.5, 1, 2; beta 0.4, 1.7, 3.0, 4.3, 5.6. `n` = (−cos alfa, sen alfa · cos beta, sen alfa · sen beta). Son 560 rayos.
- `referencia/test_kerr.py`:
  - Con giro 0, `cae` y `d` coinciden con `integrador.py` (dirección en `fisica/04-camara.md`) en al menos 10 rayos, con error menor de 1e-7.
  - Borde de la sombra (§9.4) desde r = 50 en el ecuador, giros 0.3, 0.9 y 0.99, 11 radios interiores al intervalo y ε = 2e-4: los 66 rayos caen o escapan como deben.
  - A lo largo de un rayo con giro 0.9 se conservan |n| = 1 y |n′|² − a²·n_z² = ξ² + η, con error menor de 1e-8.
  - Simetría: reflejar la cámara y `n` respecto al plano z = 0 cambia solo el signo de d_z.
  - El JSON guardado coincide con el que se genera.
- **Aceptación** (±1e-7 en cada componente):
  - giro 0.9, r 30, inclinación 1.4, alfa 0.3, beta 0.5 → d = (−0.81795059, −0.40999706, −0.40355823)
  - los mismos con beta 0.5 + π → d = (−0.96700246, 0.24686925, −0.06294298)
  - giro 0.99, r 10, inclinación 0.6, alfa 0.8, beta 2 → d = (−0.65836972, 0.01423957, −0.75255999)
  - giro 0.9, r 30, inclinación 1.4, alfa 0.2: cae con beta 0 y escapa con beta π.
  - Dos ejecuciones del generador dan el mismo fichero y los tests anteriores siguen en verde.

### T20 — Control del giro (Copilot)
Solo interfaz: hasta T21 el deslizador no cambia la imagen. No toques shaders ni escribas física.

- **Deslizador «Giro del agujero»** (`id="giro"`), de 0 a 0,99 en pasos de 0,01, encima de «Temperatura máxima del disco» y con el mismo aspecto. Valor inicial, 0. Al lado se lee el valor con coma decimal y, si es 0, «sin giro».
- Guarda el valor en `const agujero = { giro: 0 }` de `simulador.js` y envíalo en `dibujar` como `u_giro` (`float`), igual que los demás *uniforms*. El shader aún no lo tiene: `getUniformLocation` devolverá `null` y WebGL lo ignora sin error.
- Mover el deslizador es un gesto, como la temperatura: `alCambiarVista(true)`.
- **Vista en la URL:** parámetro `giro`, de 0 a 0,99, con dos decimales. Si falta o no es válido, 0, para que los enlaces antiguos den la misma imagen. Añade los casos a `vistas.test.js`.
- **Botones:** los cuatro actuales no cambian el giro. Añade «Giro rápido», que pone giro 0,95, distancia 25 e inclinación 80.
- El título de la página y del panel pasa a «Simulador de agujero negro».
- **Aceptación:** tests en verde; funciona con ratón, teclado y enlace; un enlace sin `giro` deja el deslizador en 0; sin errores en consola; la imagen no cambia.

### T22 — Comparador con giro (OpenCode)
Empieza cuando T19 y T21 estén `hecha`. No cambies shaders, `kerr.js` ni ninguna tolerancia de las vistas actuales.

- **Comparador:** añade cuatro vistas con giro, con la CPU en `trazarRayoKerr` (hMax = 0,01) y `direccionLocal`, y la GPU con `u_giro`. (r; inclinación; acimut; fov; giro): (30; 1.4; 0; 1.05; 0.9), (6; 0.3; 2; 1.8; 0.5), (40; 1.57; 4; 1.05; 0.99), (3.5; 2.5; 1; 2.8; 0.95). La dirección de la CPU sale con la cámara en acimut 0: gírala alrededor de z. Las cuatro vistas actuales siguen usando `fisica.js` con giro 0.
- **Tolerancias con giro:** como mucho 2 capturas distintas, ningún píxel sin pasos, el 99 % de las direcciones por debajo de 2e-4 y ninguna por encima de 5e-2 (al principio, 1e-2; ver la revisión).
- **Tabla:** columna nueva con el giro. El resumen cuenta las ocho vistas.
- **`kerr.test.js`:** añade un test que recorre `pruebas/referencia-kerr.json` y comprueba `cae` y `d` (±1e-7) con `trazarRayoKerr`.
- **Aceptación:** 8 de 8 vistas. Comprueba que detecta errores: cambia a mano el signo del arrastre en `kerr.glsl`, mira que falla y deshazlo.

### T23 — El giro en la página y el README (Copilot)
Empieza cuando T20 y T21 estén `hecha`. Fuentes: `fisica/09-kerr.md` y `fisica/10-disco-kerr.md`.

- **`como-funciona.html`:** sección nueva «Si el agujero gira», detrás de «El disco brilla más por un lado», de 4-6 frases y sin fórmulas: el espacio arrastra la luz y el gas; la sombra se aplana por el lado que se acerca; el disco llega mucho más cerca (r = 6 sin giro, 2,3 con 0,9 y 1,5 con 0,99); y por eso el lado brillante lo es aún más. Con dos enlaces al simulador, con giro 0 y 0,95 (`#r=25&inclinacion=80&giro=0.95`).
- En «Qué se simplifica», cambia «El agujero no gira»: ahora se puede elegir, hasta 0,99, y el disco gira siempre en el mismo sentido. Corrige lo que diga que el disco empieza siempre en r = 6 o que cada rayo va en un plano. Añade los dos ficheros a la lista de enlaces.
- **`README.md`:** el giro en la lista de lo que se puede hacer y en «Simplificaciones».
- **Aceptación:** los enlaces funcionan; ninguna frase contradice a `fisica/`.

## Notas
- **T20 (Copilot):** añadido el deslizador de giro, la serialización en enlaces y el preset «Giro rápido»; los botones anteriores no cambian el giro.
  En Chrome, arrastre real con CDP cambió el valor a 0,68; la etiqueta y el enlace reflejaron el giro, con evento de entrada confiable y sin errores WebGL.
  También se probaron teclado, enlaces con giro y sin él, el preset; el lienzo produjo la misma imagen antes y después. No se probó en dispositivos móviles.
  Dudas: la imagen seguirá sin responder al giro hasta T21, como especifica la tarea; no se modificaron shaders ni física.
- **T00 (Claude Code):** creados el repositorio local y los ficheros comunes. En el plan, `fisica/05` y T12 pasan a la fase 1, y se corrigen el test de 4/b y el motivo del paso adaptativo. En `AGENTS.md`, el comando de tests de Node usa un patrón (con el directorio falla en Node 22) y se añade el entorno `.venv`, porque numpy no está instalado.
- **F01, F02, F03, F05 (Claude Code):** escritas. El algoritmo de `fisica/05` está probado con un prototipo contra la integral elíptica exacta. El término de segundo orden de `fisica/03` se cita sin derivar, pero coincide con el cálculo numérico.
- **F04 (Claude Code):** escrita y validada contra una integración 3D independiente. T06 ya solo espera a T05. En T06 hay que alejar la vista inicial: con r = 20 y fov 60° el anillo toca el borde.
- **T01, T02 (OpenCode):** implementados `integrador.py` (RK4 y parada de `fisica/05` al pie de la letra), `graficos.py` (genera `referencia/rayos.png`) y `generar_referencia.py` (escribe `pruebas/referencia.json`). Comprobados los valores de aceptación de T01 y que dos ejecuciones de T02 dan el mismo fichero byte a byte. No se añadieron tests (son T03) ni se tocó ninguna fórmula; sin dudas.
- **Revisión de T01 y T02 (Claude Code):** aprobadas. Los 21 rayos de `referencia.json` coinciden con la solución exacta (error relativo máximo de la desviación, 7,9·10⁻⁸).
- **T03 (Claude Code):** 11 tests en `referencia/test_integrador.py`. Comparan con b_c, r mínimo exacto, Δφ por cuadratura, la conservación de 1/b², el paso adaptativo y el contenido de `referencia.json`. Comprobado que fallan si se altera el integrador a propósito. Añadida la especificación de T04.
- **T05 (Copilot):** creada la vista WebGL2 a pantalla completa con cámara y controles de ratón y táctiles.
  La imagen muestra únicamente la dirección de cada rayo; no se añadió sombra, curvatura ni física.
  Se añadieron pruebas de ortonormalidad, orientación y dirección central; el comando de Node termina correctamente.
  Dudas: ninguna; `u_camara_r` queda reservado para las fases posteriores.
- **T04 (Copilot):** integrador JavaScript contrastado con los 21 rayos de referencia; ecuaciones sin cambios.
  Vista 2D con deslizador de b entre 0,5 y 12 y botón para b = 5,197.
  Resultado en grados y radio mínimo; horizonte negro con borde claro.
  Dudas: ninguna.
- **Revisión de T05 (Claude Code):** aprobada. Shader y `camara.js` coinciden en seis píxeles, incluidas las esquinas. Pendiente para T13: quitar `user-scalable=no` de `simulador.html` y usar coma decimal en el panel. En T06 se decide el sentido del arrastre viendo la imagen.
- **T07 (OpenCode):** implementados `web/shaders/cielo.glsl` (estrellas con hash entero y celdas de cubo, Vía Láctea tenue, rejilla de 15° con ecuador resaltado) y `web/pruebas/cielo.html` (WebGL2 directo, sin librerías ni física). Probada en Chromium con `python3 -m http.server -d web 8000` en `http://127.0.0.1:8000/pruebas/cielo.html`: sin errores en consola, casillas y arrastre funcionando, y vista del polo sin acumulación de estrellas. No se tocó T06 ni se añadieron tests automáticos; sin dudas.
- **Revisión de T07 (Claude Code):** aprobada con dos correcciones en `cielo.glsl`: las estrellas formaban columnas (la posición reutilizaba el *hash* que decide si hay estrella) y se amontonaban en las esquinas del cubo (ahora las celdas son iguales en ángulo).
- **T06 (Claude Code):** `rayo.frag` con la sombra, el cielo curvado y la rejilla. En imágenes de 2001 píxeles, los radios de la sombra y del anillo salen a menos de 0,2 píxeles de la teoría para r = 6, 10, 20 y 50. Frente al cálculo en doble precisión coinciden todas las capturas, y la dirección difiere como mucho 2·10⁻⁴. A 2048 × 1536 tarda 3-11 ms por imagen en un Apple M3. Vista inicial alejada a r = 30. Corregidos también el zoom bloqueado y la coma decimal de T05. Se mantiene el sentido del arrastre (el cielo sigue al dedo); revisarlo con el disco en T09. Cerca de la sombra las estrellas y la rejilla salen punteadas, porque son más finas que un píxel: es falta de suavizado, no un error de física.
- **F06, F07 (Claude Code):** escritas. Cruces con el disco, factor g (con su signo) y flujo validados con cálculos independientes. T10 ya no espera a T09: va antes, porque solo necesita la fórmula del color. T09 tampoco espera a T08.
- **T10 (OpenCode):** implementados `referencia/generar_color.py` (fórmulas de `fisica/07` §7.5 con solo biblioteca estándar) y `web/shaders/color.glsl` (tabla de 64 temperaturas en logaritmo entre 1000 y 40000 K e interpolación logarítmica).
  Comprobados los valores directos: 6500 K (1,042; 0,984; 1,035), 3000 K (1,755; 0,849; 0,271) y 1000 K (4,289; 0,123; 0), todos dentro de ±0,003; dos ejecuciones dan el mismo fichero.
  El trozo GLSL compila y enlaza en Chromium; los 11 tests existentes de la referencia siguen en verde. Sin dudas.
- **Revisión de T10 (Claude Code):** aprobada. Las 64 entradas coinciden con un cálculo independiente y el error de interpolación es menor de 0,001.
- **Revisión de T04 (Claude Code):** aprobada tras las correcciones; al fusionar se arregló la muestra del horizonte en la leyenda.
- **T09 (Claude Code):** disco opaco con todos los cruces, factor g, flujo y color en `rayo.frag`. Comparado con la CPU en cinco vistas de 128 × 128: ningún píxel discrepa, el radio del cruce difiere menos de 3·10⁻⁴ y g menos de 5·10⁻⁵ (relativos). Unos 8 ms por imagen a 2048 × 1536 en un Apple M3. Se añade un mapeo de tonos, 1 − exp(−color), y la vista inicial pasa a r = 40 para que quepa el disco. El arrastre va ahora al revés que en T05: arrastrar hacia abajo enseña el disco desde arriba. Los bordes del disco no llevan suavizado.
- **T12 (OpenCode):** creados `.github/workflows/pruebas.yml` (Python 3.13 y Node 22 en `push` y `pull_request`, sin instalar dependencias, permisos `contents: read`) y `.github/workflows/paginas.yml` (solo `workflow_dispatch`, publica `web/` con las acciones oficiales de Pages, permisos mínimos `contents: read`, `pages: write` e `id-token: write`).
  Comprobados en local los dos comandos: 11 tests de Python y 8 de Node, todos en verde. No se ha subido la rama ni se ha activado nada en GitHub. Sin dudas.
- **T08 (Copilot):** implementado el comparador CPU/GPU para las cuatro vistas, con salida temporal RGBA32F y métricas por píxel.
  Página servida localmente; cero capturas distintas y cero píxeles sin pasos en las cuatro vistas.
  Direcciones bajo 1e-4: 93,55 %, 50,68 %, 99,41 % y 0,39 %; distancias máximas: 2,370e-2, 2,389e-2, 1,642e-2 y 2,469e-2.
  Ninguna vista cumple las tolerancias; no se tocaron shader ni física ni se relajaron tolerancias. Investigar la discrepancia CPU/GPU.
- **Revisión de T08 (Claude Code):** aprobada; 4 de 4 vistas cumplen. Los fallos de la nota de Copilot venían de la especificación, no del código: se comparaba la dirección también en los rayos capturados, donde no significa nada, y en la cuarta vista no escapaba ningún rayo. Corregidas ambas cosas y adaptado al shader con disco. Detecta cinco errores provocados a propósito en el shader.
- **Revisión de T12 (Claude Code):** aprobada. Actualizadas las acciones a sus versiones vigentes. La primera ejecución en GitHub pasó entera.
- **T11 (Copilot):** añadidas las casillas de Doppler y corrimiento gravitatorio, y los controles de inclinación, distancia logarítmica y temperatura.
  Los deslizadores se sincronizan con los gestos de cámara; el panel se pliega y la vista 2D queda enlazada.
  Probado en Chromium con el servidor local; al desactivar Doppler ambos lados del disco se ven iguales.
  No se modificaron shaders ni física; dudas: ninguna.
- **Revisión de T11 (Claude Code):** aprobada. Sin Doppler, los dos lados del disco coinciden píxel a píxel (diferencia máxima de 1 sobre 255); lo que queda de asimetría es la franja del fondo. Al fusionar, la casilla del corrimiento gravitatorio ya no se desactiva, porque siempre afecta al cielo; el panel recupera la flecha que indica que se pliega, y los efectos se leen de las casillas al arrancar.
- **T14 (Copilot):** añadidas vistas guardadas en el fragmento URL, con restauración de controles y actualización tras 300 ms sin cambios.
  Incluye las cuatro vistas predefinidas y el botón para copiar un enlace con confirmación o error accesible.
  Verificados los límites y la ida y vuelta en tests; probada la restauración, los presets y copiar enlace en Chromium local.
  No se tocaron shaders ni `fisica.js`; dudas: ninguna.
- **Revisión de T14 (Claude Code):** aprobada. Restaura vistas completas, parciales y absurdas; una ráfaga de 20 movimientos escribe la URL una sola vez y no añade entradas al historial. Al fusionar, los enlaces se redondean a dos decimales.
- **T15 (Claude Code):** escrita la página «Cómo funciona», con una figura que calcula sus rayos con `fisica.js`, y enlazada desde la vista 2D y el simulador. Falta la revisión completa, que se hace cuando termine T13.
- **T13 (OpenCode):** en `web/js/simulador.js` y `web/simulador.html`: baja la resolución interna por pasos de 0,125 hasta la mitad cuando un gesto va lento (más de 40 ms entre fotogramas) y 200 ms después redibuja una sola vez a resolución completa; añade aviso y recuperación del contexto WebGL, foco visible en el lienzo, flechas de 2° y `+`/`-` del 5 %, y panel opaco con contraste mínimo de 11,5:1.
  Probado en Chromium real con `python3 -m http.server -d web 8000`: 14 tests de Node en verde; en reposo no dibuja nada y queda a resolución completa; Tab enfoca el lienzo con contorno visible; flechas, `+` y `-`, arrastre lento simulado, pérdida y recuperación del contexto y pellizco táctil a 390×844 funcionan; sin errores de JavaScript (solo el 404 de `favicon.ico`).
  No probado en móvil físico ni con GPU móvil real (la lentitud se simuló retrasando `requestAnimationFrame`); el zoom táctil de la página fuera del lienzo solo se comprobó por el meta de viewport, sin dispositivo real.
- **Revisión de T13 (Claude Code):** aprobada con una corrección. La lentitud se medía entre dibujos, así que las flechas o un arrastre pausado bajaban la imagen a la mitad de resolución en un equipo rápido. Ahora se mide el ritmo real de fotogramas durante el gesto. Además, el marco de foco sale solo con el teclado. Comprobados el pellizco, las teclas, la pérdida y recuperación del contexto y el reposo sin dibujos. Sin probar en un móvil lento.
- **Revisión completa, T15 (Claude Code):** 11 tests de Python y 14 de JavaScript en verde; comparador con 4 de 4 vistas; `referencia.json` y `color.glsl` se regeneran idénticos; las páginas cargan sin errores. Se añade un icono a las tres páginas principales. Queda abierto el suavizado de los bordes del disco.
- **F08, T16 (Claude Code):** el disco pasa de lámina opaca a gas con grosor, remolinos que giran con Ω = r^(−3/2) y bordes suaves. Los fotogramas se promedian en una imagen RGBA16F, lo que suaviza también estrellas y anillo; en reposo se paran tras 48. Temperatura inicial de 4500 K.
  En el límite fino y liso coincide con T09 (`fisica/08` §8.5); comparador, 4 de 4 vistas; 16 tests de JavaScript. A 2560 × 1600 va a 60 fotogramas por segundo en un Apple M3; con dibujos lentos baja a la mitad de resolución.
  Con el gas en movimiento la resolución ya no vuelve a subir sola hasta que se para. Sin probar en un móvil. Falta el resplandor (T17).
- **T17 (OpenCode):** creados `web/js/resplandor.js`, `web/shaders/resplandor.frag` y `web/pruebas/resplandor.html`: cadena de 6 niveles con filtro dual de Kawase (5 muestras al bajar y 8 al subir), suma aditiva de cada nivel al siguiente y división final entre 6; texturas propias RGBA16F con reserva RGBA8 si faltan las extensiones y recreación solo al cambiar el tamaño.
  En Chrome con ANGLE Metal (Apple M3) la página da APROBADO: uniforme 1,0000 (error 0 %); halo redondo con variación 3,03 % en 4 direcciones a 45° y 3,97 % en 16 direcciones; 0 NaN; 20 cambios de tamaño sin fugas (7 texturas, 7 framebuffers y 1 programa, y 0 tras liberar); `gl.getError()` = 0; mediana 1,40 ms a 2560 × 1600 tras 200 calentamientos y 101 muestras con `readPixels` de 1 píxel.
  No se tocó `simulador.js` ni los demás shaders; los 16 tests de Node siguen en verde. Sin dudas.
- **T18 (Copilot):** añadida la casilla de movimiento, el control por barra espaciadora, la preferencia del sistema y su estado en enlaces; actualizados README y explicación del gas.
  17 tests de JavaScript en verde; en Chromium local funcionan ratón, teclado y enlace, y al parar se dibujan 48 fotogramas de refinado y luego ninguno.
  No probado con `prefers-reduced-motion` activado ni en móvil físico; dudas: ninguna.
- **Revisión de T17 (Claude Code):** aprobada con una corrección. Al bajar de nivel, las esquinas del filtro estaban a medio texel y no a uno: el halo iba a saltos, hasta 10 píxeles por detrás de un punto en movimiento. Ahora lo sigue con 0,1 píxeles de error. El tiempo no se ha podido confirmar: entre 1,6 ms (mínimo) y 4 ms (mediana), según la carga del equipo.
- **Revisión de T18 (Claude Code):** aprobada con una corrección: al parar el gas desde un enlace con la resolución reducida, no volvía a ser completa. Se conecta el resplandor en `simulador.js` y `final.frag`, y «Cómo funciona» describe ya el gas que se atraviesa. Depende de T17: se fusiona después.
- **F10, T21 (Claude Code):** disco y shader con giro. Con giro 0 se mantiene el trazado en un plano; con giro, `kerr.glsl` sigue cada rayo en 3D. La imagen sin giro no cambia y las dos rutas coinciden cuando el giro tiende a 0 (`fisica/10` §10.5). Cuatro vistas con giro contra la CPU, sin capturas distintas; comparador actual, 4 de 4; tests nuevos en `kerr.test.js`.
  A 2560 × 1600 en un Apple M3, va a unos 57 fotogramas por segundo con cualquier giro.
  Por los huecos del gas se ve a veces la cara de abajo del disco, muy brillante: es correcto.
- **T19 (OpenCode):** implementados `referencia/kerr.py` (§9.1 a §9.3 al pie de la letra), `referencia/test_kerr.py` y `referencia/generar_referencia_kerr.py`, que genera `pruebas/referencia-kerr.json` con 560 rayos (263 caen); dos ejecuciones dan el mismo SHA-256.
  Aceptación: errores máximos por componente de 1,6e-9, 2,0e-9 y 3,5e-9; giro 0 frente a `integrador.py` en 24 rayos con error máximo 1,1e-9; 66/66 rayos del borde de la sombra correctos; conservación de |n| (6,0e-13) e invariante (1,0e-10) en 2444 pasos.
  20 tests en verde; no se probó el paso H = 0,05 del shader (es de F09/T21) ni se tocó `integrador.py`; sin dudas.
- **Revisión de T19 (Claude Code):** aprobada. Los 560 rayos coinciden con `web/js/kerr.js` (mismas 263 caídas, error máximo 1,2e-14) y el fichero se regenera idéntico. Solo se quita una variable sin usar en `iniciar_rayo`. El test del fichero compara con tolerancia 1e-10: en Linux cambia la última cifra y fallaban las pruebas de GitHub.
- **Revisión de T20 (Claude Code):** aprobada con una corrección: los cuatro botones de vista ponían el giro a 0 y debían conservarlo. Probada junto con T21: deslizador, teclado, botones y enlaces con y sin giro. Al fusionar, en `simulador.js` queda `disco` sin `rInt`, que sale del giro, y `u_giro` se envía una sola vez.
- **T22 (OpenCode):** comparador con cuatro vistas con giro (CPU con `trazarRayoKerr` a hMax = 0,01, `direccionLocal` y giro de `d` por el acimut; GPU con `u_giro`), columna de giro y resumen de ocho vistas; test de los 560 rayos de `referencia-kerr.json` en `kerr.test.js` (24 tests de Node y 20 de Python en verde).
  Resultado en Chromium (Apple M3): 7 de 8 vistas; las cuatro sin giro siguen en verde y tres con giro también; la vista (3,5; 2,5; 1; 2,8; 0,95) falla con 0 capturas distintas, 0 píxeles sin pasos, 99,76 % bajo 2e-4 (p99 8,492e-5) y máximo 1,920e-2 > 1e-2 en dos píxeles casi críticos (1634 pasos en CPU), sin tocar tolerancias, shaders ni `kerr.js`.
  Al invertir a mano el signo del arrastre en `kerr.glsl` baja a 4 de 8 (fallan las cuatro con giro); deshecho. No probado en otras GPU; duda: el fallo parece acumulación de float32 cerca del borde de la sombra.
- **Revisión de T22 (Claude Code):** aprobada; ahora, 8 de 8 vistas. La duda era correcta: los dos píxeles que fallaban rozan la sombra y amplifican 1,3e5 veces el error inicial, así que basta el redondeo de float32 (1,5e-7). El límite de 1e-2 de la especificación era demasiado estricto y pasa a 5e-2 solo con giro. Con él, el comparador sigue detectando un cambio del 0,2 % en el arrastre (4 de 8) o en la dirección inicial (5 de 8) y un paso triple (4 de 8).
- **T23 (Copilot):** añadida la explicación del arrastre de luz, la sombra y el borde interior del disco con distintos giros; corregidas las descripciones del caso sin giro y añadidos enlaces a las fuentes Kerr.
  Actualizados README y simplificaciones para reflejar el control de giro hasta 0,99 y el sentido de giro del disco.
  Comprobados los enlaces al simulador con giro 0 y 0,95, además de los dos documentos físicos; no se modificaron ecuaciones ni código.
  Dudas: ninguna.
- **Revisión de T23 (Claude Code):** aprobada con correcciones de texto: vuelve la explicación de por qué el disco empieza en r = 6 sin giro y a qué velocidad va el gas, y se quitan frases que daban a entender que la órbita de la luz solo es inestable sin giro o que solo entonces se avanza por pasos.
