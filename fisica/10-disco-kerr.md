# 10. El disco alrededor de un agujero que gira

El gas gira en el plano ecuatorial, en el mismo sentido que el agujero. Con $a = 0$, todo se reduce a `06-disco.md`, `07-corrimiento.md` y `08-volumen.md`.

## 10.1 Borde interior y velocidad

La última órbita estable (Bardeen, Press y Teukolsky, 1972), con

$$Z_1 = 1+\sqrt[3]{1-a^2}\left(\sqrt[3]{1+a}+\sqrt[3]{1-a}\right), \qquad Z_2 = \sqrt{3a^2+Z_1^2}$$

es

$$\boxed{r_{\text{ISCO}} = 3+Z_2-\sqrt{(3-Z_1)(3+Z_1+2Z_2)}}, \qquad \boxed{\Omega = \frac{1}{r^{3/2}+a}}$$

| $a$ | 0 | 0,5 | 0,9 | 0,95 | 0,99 |
|---|---|---|---|---|---|
| $r_{\text{ISCO}}$ | 6 | 4,233 | 2,321 | 1,937 | 1,455 |

## 10.2 Factor g

El reloj del gas cumple $\dfrac{dt}{d\tau} = \dfrac{1+a\,r^{-3/2}}{\sqrt{1-3/r+2a\,r^{-3/2}}}$. Con la cámara quieta y $N_0^2 = 1-2r_0/\Sigma_0$:

$$\boxed{g = \frac{\sqrt{1-3/r+2a\,r^{-3/2}}}{N_0\,(1+a\,r^{-3/2})\,(1-\Omega\,\xi)}}$$

$\xi$ es el del fotón real; sin giro, $\xi = -\texttt{giro}$ de §7.2.

**Los dos interruptores.** Dentro de la ergosfera ($r < 2$ en el ecuador) nadie puede estar quieto, así que §7.3 no sirve tal cual. Se usa el observador sin momento angular, cuyo reloj marca

$$\alpha = \sqrt{\frac{r^2\Delta}{\mathcal A}}, \qquad \mathcal A = (r^2+a^2)^2-a^2\Delta, \qquad g_{\text{grav}} = \frac{\alpha}{N_0}, \qquad g_{\text{dop}} = \frac{g}{g_{\text{grav}}}$$

Con giro, el arrastre del espacio queda dentro de $g_{\text{dop}}$. El reparto es una convención; el producto, no.

## 10.3 Brillo

Page y Thorne (1974), con $x = \sqrt r$, $x_0 = \sqrt{r_{\text{ISCO}}}$ y las raíces de $x^3-3x+2a$:

$$x_1 = 2\cos\frac{\arccos a-\pi}{3}, \qquad x_2 = 2\cos\frac{\arccos a+\pi}{3}, \qquad x_3 = -2\cos\frac{\arccos a}{3}$$

$$F \propto \frac{1}{r^2\,(x^3-3x+2a)}\left[x-x_0-\frac32a\ln\frac x{x_0}-\sum_i\frac{3(x_i-a)^2}{x_i(x_i-x_j)(x_i-x_k)}\ln\frac{x-x_i}{x_0-x_i}\right]$$

`kerr.js` calcula $T/T_{\max} = (F/F_{\max})^{1/4}$ en una tabla de 512 valores, que el shader interpola. $T_{\max}$ es la misma para cualquier giro. Con giro, el máximo está más cerca del agujero ($r \approx 2{,}8$ con $a = 0{,}95$), y por eso la parte exterior se ve mucho más oscura.

## 10.4 El gas en el shader

- **Dónde está:** $|n_z| < 0{,}036$, con $\mathbf n$ de §9.1. Ya no se conocen los cruces de antemano: se busca en cada paso, interpolando $n_z$ en línea recta.
- **Longitud recorrida,** para el observador sin momento angular y cerca del ecuador: $\dfrac{d\ell}{d\lambda} = \dfrac{r^2\,(1-\omega\xi)}{\alpha}$, con $\omega = \dfrac{2ar}{\mathcal A}$. Con $a = 0$ es la de §8.2.
- **Remolinos:** los arrastra $\Omega$. Cada capa dura 0,97 vueltas del borde interior, 90 masas sin giro y 22 con $a = 0{,}95$; si durase más, se enrollarían demasiado. Por debajo de $r = 6$ su tamaño se reduce en proporción al radio.

## 10.5 Validación

- $F$ coincide con la integral general de Page y Thorne, con un error relativo de $10^{-5}$ o menos, para $a$ = 0, 0,5, 0,9, 0,95 y 0,99. $dt/d\tau$ coincide con la normalización de la métrica hasta $10^{-15}$.
- Con $a = 0$, la imagen es la de la versión anterior: diferencia mediana de brillo de $3\cdot10^{-4}$ o menos en cuatro vistas.
- Con $a = 10^{-4}$, el código de Kerr y el de Schwarzschild, que son independientes, dan la misma imagen del disco: diferencia mediana de $10^{-4}$, con el mismo paso.
- **Paso del shader:** con giro se usa $H = 0{,}1$ en vez de 0,05. En cuatro vistas, ninguna captura distinta de la CPU y un error en $\mathbf d$ menor de $10^{-4}$ en el 99 % de los rayos; un píxel abarca unos $6\cdot10^{-4}$. Solo lo superan algunos rayos que rozan la sombra.
