# Simulador de agujero negro — plan

Web estática que dibuja en tiempo real cómo se ve un agujero negro de Schwarzschild: la sombra, el anillo de Einstein, el cielo de estrellas deformado y, al final, el disco de acreción con su asimetría por efecto Doppler. Cada píxel es un rayo de luz que se integra hacia atrás por el espacio-tiempo curvo, en un *shader* de WebGL2.

Tiene dos objetivos a la vez:
1. **Física correcta y explicada:** Claude Code escribe las derivaciones en `fisica/`, y quedan ahí para leerlas cuando apetezca.
2. **Un proyecto vistoso y publicable** en GitHub Pages, bueno para el CV.

Este fichero es el plan común para todas las IAs. Las tareas vivas van en `TAREAS.md` y las reglas de trabajo, en `AGENTS.md`.

---

## 1. La física en una página

Unidades geométricas: **G = c = M = 1**. Todas las distancias van en masas del agujero negro.

- **Métrica de Schwarzschild:** ds² = −(1 − 2/r) dt² + (1 − 2/r)⁻¹ dr² + r² (dθ² + sin²θ dφ²).
- **Horizonte de sucesos:** r = 2.
- **Cada rayo se mueve en un plano** que pasa por el centro, por simetría esférica. Por eso basta con resolver un problema 2D por rayo.
- **Ecuación de la órbita de la luz** (con u = 1/r y el parámetro de impacto b = L/E):
  - (du/dφ)² = 1/b² − u² (1 − 2u)
  - Derivando una vez: **u″ + u = 3u²**. Sin el término 3u² sería una recta: ese término es toda la gravedad.
- **Esfera de fotones:** r = 3. Ahí la luz puede orbitar (de forma inestable).
- **Parámetro de impacto crítico:** b_c = 3√3 ≈ 5,196. Si b < b_c, el rayo cae; si b > b_c, escapa desviado. Por eso la sombra mide √27 ≈ 5,2 veces M de radio aparente, más que el horizonte.
- **Desviación débil** (b grande): Δφ ≈ 4/b, el resultado de Einstein de 1915 (el doble que con Newton). Es el test de validación principal.
- **Del píxel al rayo:** para un observador quieto en r_cam, un rayo que sale con ángulo α respecto a la dirección radial tiene b = r_cam sin α / √(1 − 2/r_cam).
- **Disco de acreción:** fino, en el plano ecuatorial, desde la última órbita circular estable (**ISCO, r = 6**) hasta r ≈ 20. Los corrimientos al rojo gravitatorio y Doppler hacen que un lado brille mucho más que el otro.

Cada fórmula tiene su derivación completa en `fisica/` (ver §4). **Ninguna fórmula entra en el código sin su derivación revisada por Opus.**

## 2. Decisiones de arquitectura

1. **Web estática, sin build:** HTML, CSS y JS en módulos ES, WebGL2 directo con un *quad* a pantalla completa. Nada de Three.js, frameworks ni npm. Se sirve con `python3 -m http.server`.
2. **Tres implementaciones del mismo integrador, una sola verdad:**
   - `referencia/` en Python con numpy: la versión lenta y clara para generar datos de referencia.
   - `web/js/fisica.js`: el mismo algoritmo en JS, para la vista 2D y para los tests en Node.
   - `web/shaders/rayo.frag`: el mismo algoritmo en GLSL, en la GPU.
3. **El contrato entre todas es `pruebas/referencia.json`:** generado por Python, contiene para una lista de valores de b el ángulo de desviación, si el rayo cae y el r mínimo. Los tests de JS lo cumplen, y un **comparador CPU/GPU** renderiza una imagen pequeña con `fisica.js` y con el shader y comprueba que coinciden. Así un error en el shader no puede esconderse detrás de una imagen bonita.
4. **Convenciones fijas en `CONVENCIONES.md`:** unidades, ejes, orientación de la cámara, nombres de los *uniforms* del shader y firmas de las funciones. Solo las cambia Claude Code.
5. **Cielo de estrellas procedural** generado por código, no una foto: sin problemas de licencia y con resolución infinita.
6. **Precisión:** el shader trabaja en float32. En la variable φ la ecuación es regular en el horizonte; lo delicado son los rayos casi críticos (muchas vueltas cerca de r = 3, donde el error crece) y los casi radiales (b → 0, donde u cambia muy deprisa con φ). El paso adaptativo se diseña para esos dos casos en `fisica/05`. Un rayo se da por capturado al cruzar r = 2,0001.

## 3. Quién hace qué

| IA | Papel | Por qué |
|---|---|---|
| **Claude Code (Opus 5.5)** | Físico y arquitecto: derivaciones en `fisica/`, `CONVENCIONES.md`, la especificación de cada tarea, toda la física del shader y la **revisión final de cada rama** | Es el único fiable con la física. Un signo mal puesto da una imagen plausible pero falsa, y solo una revisión con las ecuaciones lo detecta |
| **GitHub Copilot** | La parte de WebGL: el *quad*, la cámara orbital con ratón y táctil, la interfaz, los tests en Node, el comparador CPU/GPU y GitHub Actions + Pages. Tareas como *issues* para su agente en la nube | Código bien acotado y con tests, y fontanería gráfica estándar |
| **OpenCode + DeepSeek 4.1 Flash** | Lo mecánico: el integrador de referencia en Python a partir de la especificación, los gráficos de rayos 2D, el cielo procedural, perfiles de rendimiento, limpieza y comentarios | Cuota casi ilimitada para trabajo repetitivo. **No escribe ni cambia fórmulas físicas**: si cree que una está mal, lo anota para Opus |

Nada de este proyecto es privado, así que no hay problema en que el código pase por los servidores de DeepSeek.

## 4. El cuaderno de física (`fisica/`)

Lo escribe Claude Code antes de programar cada fase, como markdown con LaTeX, que GitHub muestra bien. No bloquea a nadie: no hay ejercicios. La web enlaza estos ficheros en una página «Cómo funciona».

1. `01-metrica.md` — de la métrica a las cantidades conservadas E y L (simetrías → vectores de Killing).
2. `02-orbita-luz.md` — geodésicas nulas, la ecuación u″ + u = 3u², la esfera de fotones y b_c.
3. `03-desviacion.md` — desviación débil por perturbaciones (Δφ ≈ 4/b) y comparación con Newton.
4. `04-camara.md` — del píxel al rayo: la base local del observador, α y b, y cómo volver a 3D desde el plano de cada rayo.
5. `05-integracion.md` — RK4 en φ, paso adaptativo, criterios de parada (capturado o escapado) y estimación del error.
6. `06-disco.md` — órbitas circulares, ISCO, velocidad angular Ω = r^(−3/2), cruce del rayo con el plano del disco.
7. `07-corrimiento.md` — corrimiento al rojo gravitatorio y Doppler, factor g, intensidad observada ∝ g⁴ y color por temperatura.

## 5. Cómo trabajan juntas

1. **Una tarea = una rama = una carpeta.** `git worktree add ../agujero-copilot -b copilot/T05-camara`. Las ramas llevan el agente de prefijo: `claude/`, `copilot/`, `opencode/`.
2. **`TAREAS.md`:** ID, agente, estado (`pendiente` · `en curso` · `en revisión` · `hecha`), ficheros que puede tocar y criterio de aceptación. Un agente solo toca los ficheros de su tarea.
3. **Al terminar**, el agente deja los tests en verde, pone la tarea `en revisión` y escribe una nota de 3-5 líneas: qué hizo, qué no y qué dudas tiene.
4. **Revisión con Opus** en Claude Code: `git diff main...<rama>`, tests y comparador CPU/GPU. Veredicto: *fusionar*, *corregir* (con una lista concreta, que vuelve al mismo agente) o *descartar*. Tú fusionas solo lo aprobado.
5. **Física primero:** ninguna tarea que use una fórmula empieza hasta que su fichero de `fisica/` está revisado por Claude Code.

**Ritmo:** la revisión va por la tarde. Las tareas de Copilot (en la nube) y de OpenCode se lanzan por la noche.

## 6. Fases

### Fase 0 — Cimientos (Claude Code, una sesión)
- Repo `agujero-negro`, `AGENTS.md` con `CLAUDE.md` como enlace, este `PLAN.md`, `TAREAS.md` y `CONVENCIONES.md`.
- `fisica/01-metrica.md`.

### Fase 1 — La luz en 2D
- **Física:** `fisica/02`, `03` y `05`. El `05` va aquí porque T01 se programa a partir de él.
- **T01 OpenCode:** `referencia/integrador.py` (RK4 en φ) según la especificación de `fisica/05`, y `referencia/graficos.py`, que dibuja un abanico de rayos con b de 2 a 10 alrededor del agujero.
- **T02 OpenCode:** `referencia/generar_referencia.py` → `pruebas/referencia.json`.
- **T03 Claude Code:** tests de la referencia contra los resultados exactos: b_c = 3√3, r mínimo de 3 en el caso crítico y Δφ → 4/b para b grande. El error relativo de 4/b es ≈ 2,9/b, así que se exige < 1 % en b = 1000; en b = 100 se compara con el segundo orden, 4/b + 15π/(4b²), con error < 0,5 %.
- **T04 Copilot:** `web/js/fisica.js` con sus tests en Node contra `referencia.json`, y una **vista 2D interactiva**: mueves b con un deslizador y ves el rayo curvarse, rodear la esfera de fotones o caer.
- **T12 Copilot:** GitHub Actions (tests en cada push) y Pages. Va en esta fase porque el hito es publicar.

**Hito:** la vista 2D publicada. Ya es un explicador útil por sí solo.

### Fase 2 — La sombra en 3D
- **Física:** `fisica/04`.
- **T05 Copilot:** WebGL2 base: *quad*, bucle de dibujo, cámara orbital con ratón y táctil, *uniforms* según `CONVENCIONES.md`. No usa física nueva, así que puede hacerse en paralelo con la fase 1.
- **T06 Claude Code:** `rayo.frag`: del píxel al plano del rayo, la integración y de vuelta a una dirección en el cielo.
- **T07 OpenCode:** cielo procedural de estrellas en el shader, con una rejilla opcional de coordenadas para ver bien la deformación.
- **T08 Copilot:** comparador CPU/GPU (imagen de 64 × 64, diferencia máxima por debajo de una tolerancia).

**Hito:** la sombra negra, el anillo de Einstein y las estrellas duplicadas alrededor, a 60 fps en el MacBook.

### Fase 3 — El disco de acreción
- **Física:** `fisica/06` y `07`.
- **T09 Claude Code:** el cruce del rayo con el disco (todos los cruces, para ver la imagen secundaria por debajo del agujero) y el factor g.
- **T10 OpenCode:** color por temperatura (cuerpo negro → RGB) como tabla precomputada, y ajuste de brillo y exposición.
- **T11 Copilot:** interfaz: activar o desactivar Doppler, corrimiento gravitatorio, disco y cielo, y la inclinación de la cámara.

**Hito:** la imagen clásica, con el lado que se acerca mucho más brillante, y un interruptor que enseña cómo cambia sin Doppler.

### Fase 4 — Pulido
- **T13 OpenCode:** rendimiento en móvil (menos pasos, menos resolución interna) y accesibilidad de los controles.
- **T14 Copilot:** enlaces que guardan la vista (posición e inclinación en la URL) y vistas predefinidas: cenital, de canto y muy cerca de la esfera de fotones.
- **T15 Claude Code:** página «Cómo funciona», que enlaza el cuaderno, y revisión completa.

### Después, sin fecha
- **Caída libre:** la cámara cae hacia el horizonte (otra base local para el observador).
- **Kerr:** agujero negro en rotación. Es mucho más difícil: los rayos ya no van en un plano. Es un buen proyecto para cuando estés en la carrera de Física.

## 7. Riesgos

- **Una física mal hecha que parece bonita.** Es el riesgo principal. Contra él están `referencia.json`, el comparador CPU/GPU y la norma de que DeepSeek no toca fórmulas.
- **Precisión en float32** en los rayos casi críticos y casi radiales: el paso adaptativo y el umbral r = 2,0001; si hay ruido o anillos falsos, se revisa primero aquí.
- **Rendimiento:** cientos de pasos por píxel. Se mide desde la fase 2 y se baja la resolución interna antes de recortar física.
- **Complejidad:** si una tarea pide Three.js, un bundler o un framework, la respuesta es no.
- **Imágenes de otros:** nada de fotogramas de *Interstellar* ni de imágenes del EHT copiadas en el repo; se enlazan como referencia, no se incluyen.
