# 6. El disco de acreción

Gas en órbita en el plano $z = 0$, entre la última órbita estable y un borde exterior elegido, $r = 20$. Es un disco fino (sin grosor) y **opaco**: de cada rayo solo se ve el primer cruce, contando desde la cámara.

## 6.1 Órbitas circulares e ISCO

Para un objeto con masa, $d\tau^2 = -ds^2$ y las cantidades conservadas de `01-metrica.md` dan

$$\left(\frac{dr}{d\tau}\right)^2 = E^2 - V(r), \qquad V(r) = \left(1-\frac2r\right)\left(1+\frac{L^2}{r^2}\right)$$

Una órbita circular exige $V' = 0$, de donde $L^2 = \dfrac{r^2}{r-3}$, y por tanto

$$E = \frac{1-2/r}{\sqrt{1-3/r}}, \qquad L = \frac{\sqrt r}{\sqrt{1-3/r}}$$

Es estable si $V'' > 0$. El límite $V'' = 0$ coincide con el mínimo de $L(r)$: $\dfrac{d}{dr}\dfrac{r^2}{r-3} = 0$ da

$$\boxed{r_{\text{ISCO}} = 6}$$

Más adentro el gas cae casi en picado y apenas brilla, así que el disco empieza ahí.

## 6.2 Velocidad del gas

La velocidad angular vista desde lejos es

$$\boxed{\Omega = \frac{d\varphi}{dt} = \frac{L}{r^2}\cdot\frac{1-2/r}{E} = r^{-3/2}}$$

igual que la tercera ley de Kepler. El reloj del gas cumple $\dfrac{dt}{d\tau} = \dfrac{1}{\sqrt{1-3/r}}$. Para un observador quieto en el mismo radio, el gas pasa a velocidad

$$v = \frac{r\,\Omega}{\sqrt{1-2/r}} = \frac{1}{\sqrt{r-2}}$$

En $r = 6$ es **la mitad de la velocidad de la luz**.

## 6.3 Cruce del rayo con el disco

La posición del rayo es $\frac1u(\cos\varphi\,\mathbf e_1 + \sin\varphi\,\mathbf e_2)$ (`04-camara.md`). Cruza $z = 0$ cuando $\cos\varphi\,e_{1z} + \sin\varphi\,e_{2z} = 0$, es decir en

$$\varphi_k = \varphi_0 + k\pi, \qquad \varphi_0 = \operatorname{atan2}(-e_{1z},\,e_{2z}) \bmod \pi$$

tomando $\varphi_0$ en $(0, \pi]$. Los ángulos se conocen **antes** de integrar; solo falta saber $u$ en ellos.

En el paso de $\varphi$ a $\varphi + h$ que contiene $\varphi_k$, con $t = (\varphi_k - \varphi)/h$, se interpola con un polinomio cúbico de Hermite:

$$u_k = (1+2t)(1-t)^2\,u + t(1-t)^2\,h\,v + t^2(3-2t)\,u_n + t^2(t-1)\,h\,v_n$$

Si $u_k > 0$ y $r_{\text{int}} \le 1/u_k \le r_{\text{ext}}$, el rayo toca el disco y termina. Si no, se sigue hasta el cruce siguiente, $\varphi_k + \pi$. Los cruces $k = 1, 2, \dots$ dan la imagen secundaria (la cara de abajo, asomando por debajo de la sombra) y las siguientes, cada vez más finas.

**Orden dentro del paso:** primero el cruce con el disco y después la captura y el escape de `05-integracion.md`. Como $h \le 0{,}05 < \pi$, hay como mucho un cruce por paso.

**Caso límite:** si $e_{1z} = e_{2z} = 0$, el rayo viaja dentro del plano del disco. El disco no tiene grosor, así que no se ve.

## 6.4 Brillo propio del disco

La energía que emite por unidad de superficie un disco estacionario en Schwarzschild (Page y Thorne, 1974) es proporcional a

$$F(r) = \frac{1}{(r-3)\,r^{5/2}}\left[\sqrt r - \sqrt6 + \frac{\sqrt3}{2}\ln\frac{(\sqrt r+\sqrt3)(\sqrt6-\sqrt3)}{(\sqrt r-\sqrt3)(\sqrt6+\sqrt3)}\right]$$

Vale 0 en $r = 6$ y es máxima en $r \approx 9{,}551$, donde el valor de esta expresión es $F_{\max} = 1{,}14589\cdot10^{-4}$. El disco emite como un cuerpo negro local, $F \propto T^4$, así que

$$\boxed{T(r) = T_{\max}\left(\frac{F(r)}{F_{\max}}\right)^{1/4}}$$

| $r$ | 6,5 | 7 | 9,551 | 12 | 15 | 20 |
|---|---|---|---|---|---|---|
| $T/T_{\max}$ | 0,645 | 0,818 | 1 | 0,961 | 0,884 | 0,767 |

$T_{\max}$ es una **elección visual**: 6500 K por defecto. Un disco real es mucho más caliente (de $10^5$ a $10^7$ K) y se vería blanco azulado y uniforme.

## 6.5 Validación

En 200 rayos al azar, los 202 cruces coinciden con los de la integración 3D independiente de `04-camara.md`, con un error relativo en $r$ de $2\cdot10^{-9}$ ($H = 0{,}002$). Con $H = 0{,}05$, el error entre $r = 2{,}5$ y $20$ es de $1{,}5\cdot10^{-7}$. La forma cerrada de $F$ coincide con la integral general de Page y Thorne hasta $3\cdot10^{-11}$.
