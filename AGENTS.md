# AGENTS.md — reglas para todas las IAs

Lo leen Claude Code, GitHub Copilot y OpenCode (DeepSeek). `CLAUDE.md` es un enlace a este fichero.

## Proyecto
Simulador web de un agujero negro de Schwarzschild: trazado de rayos de luz por el espacio-tiempo curvo en un shader de WebGL2. Plan completo en `PLAN.md`, tareas en `TAREAS.md` y convenciones (unidades, ejes, *uniforms*, firmas) en `CONVENCIONES.md`.

## Reglas
1. **Todo en español:** código, comentarios, commits y textos de la web.
2. **Trabaja solo en tu tarea.** Lee su entrada en `TAREAS.md` y toca únicamente los ficheros que indica. Si necesitas tocar otro, para y anótalo en la tarea.
3. **La física es de Claude Code.** Las fórmulas salen de `fisica/` y están revisadas por Opus. Si no eres Claude Code, no escribas, cambies ni «simplifiques» ninguna ecuación ni criterio de parada. Si crees que una está mal, anótalo en la tarea y sigue.
4. **`CONVENCIONES.md` y `pruebas/referencia.json` no se cambian a mano.** El JSON solo lo regenera `referencia/generar_referencia.py`.
5. **Simple antes que listo:** WebGL2 directo, módulos ES y librerías solo desde cdn.jsdelivr.net; Python con numpy y matplotlib. Sin Three.js, frameworks, bundlers ni npm.
6. **Unidades geométricas G = c = M = 1** en todo el código. Nada de constantes físicas en SI.
7. **Al terminar:** tests en verde, comparador CPU/GPU en verde si tocaste el shader, estado `en revisión` en `TAREAS.md` y una nota de 3-5 líneas (qué hiciste, qué no, qué dudas).

## Comandos
```bash
python3 -m venv .venv && .venv/bin/pip install numpy matplotlib   # solo la primera vez
source .venv/bin/activate                            # en cada terminal
python3 -m unittest discover -s referencia          # tests de la referencia
python3 referencia/generar_referencia.py            # regenera pruebas/referencia.json
node --test "web/js/*.test.js"                       # tests de fisica.js
python3 -m http.server -d web 8000                   # la web en http://127.0.0.1:8000
```

## Ramas
`<agente>/<ID>-<nombre>`, por ejemplo `copilot/T05-camara`. Una carpeta por rama con `git worktree`. Solo se fusiona en `main` lo que Opus ha revisado.
