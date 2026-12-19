# 4. La cámara: del píxel al cielo

Los ejes, la base de la cámara y el paso de píxel a dirección $\mathbf n$ están en `CONVENCIONES.md`. Aquí se deriva qué rayo corresponde a cada $\mathbf n$ y a qué punto del cielo llega.

## 4.1 Lo que mide un observador quieto

El observador está en $r_0$, con $f_0 = 1 - 2/r_0$ y $u_0 = 1/r_0$. Con sus reglas, un desplazamiento radial $dr$ mide $dr/\sqrt{f_0}$ y uno transversal mide $r_0\,d\varphi$.

Un rayo que forma un ángulo $\alpha$ con la dirección al centro cumple entonces

$$\tan\alpha = \frac{r_0\,d\varphi}{-dr/\sqrt{f_0}}$$

y, como $du = -u^2\,dr$:

$$\boxed{\left.\frac{du}{d\varphi}\right|_0 = u_0\sqrt{1-2u_0}\;\frac{\cos\alpha}{\sin\alpha}}$$

Al llevarlo a $(du/d\varphi)^2 = 1/b^2 - u^2(1-2u)$ sale el parámetro de impacto:

$$\boxed{b = \frac{r_0\sin\alpha}{\sqrt{1-2/r_0}}}$$

El rayo se sigue hacia atrás en el tiempo. Como la métrica no cambia al invertir $t$, el camino es el mismo que recorrió la luz.

## 4.2 El plano del rayo

Cada rayo se queda en el plano que forman el centro, la cámara y $\mathbf n$. Con $\mathbf e_1$ = `radial`:

$$\cos\alpha = -\,\mathbf n\cdot\mathbf e_1, \qquad \mathbf p = \mathbf n + \cos\alpha\,\mathbf e_1, \qquad \sin\alpha = |\mathbf p|, \qquad \mathbf e_2 = \frac{\mathbf p}{\sin\alpha}$$

La posición a lo largo del rayo es $\dfrac{1}{u(\varphi)}\left(\cos\varphi\,\mathbf e_1 + \sin\varphi\,\mathbf e_2\right)$, con $\varphi = 0$ en la cámara.

## 4.3 La vuelta al cielo

Si el rayo escapa, lo hace en $\varphi_f$, donde $u = 0$. El cielo está infinitamente lejos, así que el punto que se ve es

$$\boxed{\mathbf d = \cos\varphi_f\,\mathbf e_1 + \sin\varphi_f\,\mathbf e_2}$$

Sin gravedad $\varphi_f = \pi - \alpha$ y queda $\mathbf d = \mathbf n$, como debe ser.

## 4.4 Algoritmo por píxel

1. Calcular `n` y la base según `CONVENCIONES.md`.
2. `cosA = -dot(n, radial)`, `p = n + cosA*radial`, `sinA = length(p)`.
3. **Rayo casi radial,** `sinA < 1e-4`: el plano no está bien definido. Si `cosA > 0`, negro; si no, `d = n`. El error que se comete es menor que $10^{-5}$ radianes.
4. `e2 = p/sinA`, `u0 = 1/r`, `du0 = u0*sqrt(1 - 2*u0)*cosA/sinA`.
5. Integrar con `fisica/05`. Si cae, negro; si escapa, `d = cos(phi_final)*radial + sin(phi_final)*e2`.
6. El color es el del cielo en la dirección `d`.

`sinA` se calcula como longitud de `p`, no como `sqrt(1 - cosA²)`, que pierde precisión en float32 cuando $\alpha$ es pequeño.

Si se agotan los pasos del shader, el píxel se pinta de **magenta** durante el desarrollo: así el fallo se ve y no se confunde con la sombra.

## 4.5 Tamaño de la sombra y del anillo

El borde de la sombra es $b = 3\sqrt3$:

$$\boxed{\sin\alpha_s = \frac{3\sqrt3}{r_0}\sqrt{1-\frac{2}{r_0}}}$$

Para $r_0 > 3$ vale la solución con $\alpha_s < 90°$. En $r_0 = 3$ la sombra ocupa medio cielo, y más cerca pasa de la mitad.

El **anillo de Einstein** es la imagen del punto que está justo detrás del agujero, $\varphi_f = \pi$. No tiene fórmula cerrada sencilla; se calcula numéricamente.

Con `fov` = 60°, el radio en la imagen, como fracción de la mitad de su altura, es $\tan\alpha/\tan 30°$:

| $r_0$ | $\alpha$ sombra | radio sombra | $\alpha$ anillo | radio anillo |
|---|---|---|---|---|
| 6 | 45,000° | 1,732 | 61,889° | 3,242 |
| 10 | 27,695° | 0,909 | 44,875° | 1,724 |
| 20 | 14,269° | 0,440 | 29,828° | 0,993 |
| 50 | 5,844° | 0,177 | 17,873° | 0,559 |

Son los valores de aceptación de `rayo.frag`. Con $r_0 = 20$ el anillo toca justo el borde de la imagen, así que la vista inicial del simulador debería estar algo más lejos.

## 4.6 Validación

El camino completo, de `n` a `d`, se comparó con una integración en 3D que no usa ni el plano ni $u(\varphi)$: la ecuación equivalente $\ddot{\mathbf x} = -3h^2\,\mathbf x/r^5$, con $h = |\mathbf x\times\dot{\mathbf x}|$. En 150 rayos al azar con $r_0$ entre 3,5 y 100 coincidieron las 50 capturas, y la mayor diferencia de dirección fue de $1{,}4\cdot10^{-9}$ radianes (con $H = 0{,}002$).

Con $H = 0{,}05$, un rayo a 0,001 radianes del borde de la sombra necesita unos 220 pasos. El máximo de 400 deja margen.

**Pendiente:** un observador quieto cerca del agujero también ve el cielo más azul y brillante. Se trata en `07-corrimiento.md`; hasta entonces el cielo solo se deforma.
