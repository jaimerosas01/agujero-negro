# 2. La órbita de la luz

Partimos de $E$, $L$ y $b = L/E$ (véase `01-metrica.md`).

## 2.1 La ecuación de la órbita

Para la luz $ds^2 = 0$. Dividiendo por $d\lambda^2$ y sustituyendo $dt/d\lambda = E/f$ y $d\varphi/d\lambda = L/r^2$, con $f = 1 - 2/r$:

$$\left(\frac{dr}{d\lambda}\right)^2 = E^2 - \frac{L^2}{r^2}\left(1 - \frac{2}{r}\right)$$

Con $u = 1/r$ se tiene $\dfrac{du}{d\varphi} = -\dfrac{1}{r^2}\dfrac{dr}{d\varphi} = -\dfrac{1}{L}\dfrac{dr}{d\lambda}$, y por tanto

$$\boxed{\left(\frac{du}{d\varphi}\right)^2 = \frac{1}{b^2} - u^2(1 - 2u)}$$

Derivando respecto a $\varphi$ y dividiendo por $2\,du/d\varphi$:

$$\boxed{u'' + u = 3u^2}$$

Sin el término $3u^2$ la solución es $u = \sin\varphi / b$, una recta que pasa a distancia $b$ del centro. Ese término es toda la gravedad. La segunda forma es la que se integra: no tiene raíces ni cambios de signo en el punto de máximo acercamiento.

## 2.2 Esfera de fotones

Una órbita circular exige $u'' = 0$ con $u$ constante: $u = 3u^2$, es decir $r = 3$. Es inestable: con $u = 1/3 + \varepsilon$ queda $\varepsilon'' = \varepsilon$, y cualquier desvío crece como $e^{\varphi}$.

## 2.3 Parámetro de impacto crítico

$V(u) = u^2(1-2u)$ tiene su máximo en $u = 1/3$ y vale $1/27$. Un rayo que llega de lejos rebota solo si $1/b^2 < 1/27$:

$$\boxed{b_c = 3\sqrt{3} \approx 5{,}196}$$

Si $b < b_c$, cae; si $b > b_c$, escapa. En $b = b_c$ se enrolla en $r = 3$.

## 2.4 Radio mínimo

Si $b > b_c$, el mínimo cumple $r^3 - b^2 r + 2b^2 = 0$, cuya raíz exterior es

$$r_{\min} = \frac{2b}{\sqrt 3}\cos\left[\frac13\arccos\left(-\frac{3\sqrt3}{b}\right)\right]$$

Es exacta y sirve para validar el integrador.
