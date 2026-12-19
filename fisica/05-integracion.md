# 5. Integración numérica

Especificación completa de `referencia/integrador.py` y `web/js/fisica.js`. Se programa tal cual.

## 5.1 Sistema

Estado $(u, v)$ con $v = du/d\varphi$, llamado `du` en el código:

$$u' = v, \qquad v' = 3u^2 - u$$

Se integra con RK4 clásico en $\varphi$. La ecuación es regular en el horizonte, así que no hay nada especial en $r = 2$.

## 5.2 Paso

$$h = \frac{H}{1 + 5\,|v|}$$

con $v$ al principio del paso. Limita el giro por paso a $H$ y el cambio de $u$ a $\approx H/5$, que es lo que hace falta en los rayos casi radiales, donde $v \approx 1/b$ es enorme.

| Uso | $H$ (`h_max`) | Máximo de pasos |
|---|---|---|
| `referencia.json`, tests y `fisica.js` por defecto | 0,002 | 200 000 |
| Shader, valor inicial | 0,05 | 400 |

## 5.3 Algoritmo de `trazar_rayo(u0, du0, h_max)`

Empieza con `phi = 0`, `u = u0`, `du = du0`, `u_max = u0` y `puntos = [(0, u0)]`. En cada paso calcula `h` y el estado nuevo `(u_n, du_n)`, y comprueba **en este orden**:

1. **Captura:** si `u_n >= 1/2.0001`, termina con `cae = True`, `phi_final = phi + h`, `r_min = None`.
2. **Máximo acercamiento:** si `du > 0` y `du_n <= 0`, entonces `u_max = u_n - du_n**2 / (2*(3*u_n**2 - u_n))`.
3. **Escape:** si `u_n <= 0`, termina con `cae = False`, `phi_final = phi + h - u_n/du_n` y `r_min = 1/u_max`.
4. Si no, avanza `phi += h`, acepta el estado y añade `(phi, u)` a `puntos`.

En 1 y 3 se añade también el último punto: `(phi + h, u_n)` en la captura y `(phi_final, 0)` en el escape. Si se agotan los pasos, se lanza un error; nunca se devuelve un resultado a medias.

- El punto 2 es un desarrollo de Taylor hasta $v = 0$. El denominador es negativo ahí, porque el rebote ocurre siempre con $u < 1/3$.
- El punto 3 es una interpolación lineal. Es muy precisa porque $u'' = 0$ en $u = 0$.

`desviacion(b)` exige `b > 0`, llama a `trazar_rayo(0, 1/b)` y devuelve `phi_final - pi`, o `None` si el rayo cae.

## 5.4 Error medido

Frente a la integral elíptica exacta y al $r_{\min}$ de `02-orbita-luz.md`, en doble precisión y con 75 valores de $b$ entre 5,1962 y 1000:

| $H$ | Peor error absoluto de $\Delta\varphi$ | Peor error relativo de $\Delta\varphi$ | Peor error absoluto de $r_{\min}$ |
|---|---|---|---|
| 0,05 | $7\cdot10^{-5}$ | $7\cdot10^{-3}$ | $1{,}4\cdot10^{-4}$ |
| 0,01 | $3\cdot10^{-7}$ | $4\cdot10^{-5}$ | $6\cdot10^{-7}$ |
| 0,002 | $2{,}4\cdot10^{-9}$ | $3{,}4\cdot10^{-7}$ | $7\cdot10^{-10}$ |

El peor error relativo aparece con $b$ grande, porque ahí $\Delta\varphi$ es muy pequeño. Para la imagen cuenta el absoluto.

El error en float32 se medirá con el comparador CPU/GPU. Los rayos casi críticos son los más delicados, porque los errores crecen como $e^{\varphi}$ cerca de $r = 3$.
