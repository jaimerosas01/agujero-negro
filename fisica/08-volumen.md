# 8. El gas con grosor

Sustituye la lámina opaca de `06-disco.md` por una capa de gas que el rayo atraviesa. No cambian ni las órbitas, ni $g$, ni $F(r)$, ni el trazado del rayo.

**Qué es física y qué es decoración:** el camino de la luz, la velocidad del gas, $g$ y la temperatura media salen de las ecuaciones. El grosor, la opacidad y los remolinos son una elección visual: no se simula el gas.

## 8.1 Dónde está el gas

Ocupa $r_{\text{int}} < r < r_{\text{ext}}$ y $|z|/r < s$, con $s = 0{,}036$. En el plano del rayo,

$$\frac zr = \cos\varphi\,e_{1z} + \sin\varphi\,e_{2z} = A\sin(\varphi-\varphi_k), \qquad A = \sqrt{e_{1z}^2+e_{2z}^2}$$

salvo el signo. Por eso el rayo está dentro exactamente en los intervalos

$$|\varphi-\varphi_k| < \arcsin\frac sA \quad (\text{siempre, si } A \le s)$$

alrededor de los mismos cruces $\varphi_k$ de §6.3, conocidos antes de integrar. Se empieza por el cruce anterior a la cámara, por si está dentro del gas.

## 8.2 Longitud recorrida

Para observadores quietos, $d\ell^2 = \dfrac{dr^2}{1-2/r} + r^2d\varphi^2$. Con $dr = -r^2u'\,d\varphi$ y $u'^2 = \dfrac1{b^2} - u^2(1-2u)$, los términos en $u^2$ se cancelan:

$$\boxed{\frac{d\ell}{d\varphi} = \frac{r^2}{b\sqrt{1-2/r}}}, \qquad \frac1{b^2} = u_0'^2 + u_0^2(1-2u_0)$$

Las muestras se separan $0{,}012\,r$, con un máximo de 96 por rayo. La primera se desplaza al azar para que no se vean capas.

## 8.3 Luz acumulada

$I_\nu/\nu^3$ se conserva en el vacío; dentro del gas se suma lo que emite y se resta lo que absorbe. Integrado en frecuencias y de la cámara hacia fuera, cada tramo con profundidad óptica $\Delta\tau$ aporta

$$\Delta I = \mathcal T\,(1-e^{-\Delta\tau})\,(gT)^4, \qquad \mathcal T \to \mathcal T\,e^{-\Delta\tau}$$

con el color de $gT$ (§7.4). $\mathcal T$ es la fracción de luz que aún pasa; lo que queda al final multiplica al cielo. $\Delta\tau = \kappa\,\rho\,\Delta\ell/H$, con $H = 0{,}012\,r$ y $\kappa = 2{,}2$. Se usa la longitud del observador quieto y no la del gas, lo que cambia la opacidad, no la emisión de las zonas opacas.

## 8.4 Remolinos

Una textura de ruido periódica, en acimut y radio, modula la densidad y la temperatura. La arrastra el giro del gas:

$$\varphi_{\text{gas}} = \varphi - \Omega(r)\,t, \qquad \Omega = r^{-3/2}$$

Como lo de dentro gira más rápido, los remolinos se enrollarían sin fin. Se funden dos capas desfasadas medio periodo (90 masas) y cada una se renueva cuando su peso es cero.

La pantalla avanza 3 masas por segundo: en $r = 6$, una vuelta de $2\pi\,6^{3/2} = 92$ masas dura 31 s. No se tiene en cuenta que la luz de cada zona salió en un momento distinto.

## 8.5 Validación

Con el grosor casi nulo, opacidad enorme y sin remolinos, la imagen debe ser la de la lámina de §6. En cuatro vistas de 256 × 256, la diferencia mediana de brillo es de entre $1\cdot10^{-4}$ y $3\cdot10^{-3}$; el 95 % de los píxeles difiere menos de $2\cdot10^{-2}$. Los que difieren más de un 10 % son 52 como máximo, menos del 0,3 % de los que tienen disco.
