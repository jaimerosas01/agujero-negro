# 7. Corrimiento al rojo, Doppler y color

## 7.1 El factor g

$g = \nu_{\text{obs}}/\nu_{\text{em}}$: por cuánto se multiplica la frecuencia de la luz entre el gas y la cámara.

La frecuencia que mide alguien es $-p_\mu U^\mu$. El fotón conserva $E$ y $L_z$, su momento angular respecto al eje del disco.

- **Gas,** con $U = \frac{1}{\sqrt{1-3/r}}(1, 0, 0, \Omega)$: $\quad\nu_{\text{em}} = \dfrac{E - \Omega L_z}{\sqrt{1-3/r}}$
- **Cámara quieta** en $r_0$: $\quad\nu_{\text{obs}} = \dfrac{E}{\sqrt{1-2/r_0}}$

$$g = \frac{\sqrt{1-3/r}}{\sqrt{1-2/r_0}\,\left(1-\Omega\,L_z/E\right)}$$

## 7.2 El signo de $L_z$

Es el punto donde es más fácil equivocarse. El rayo se traza **hacia atrás**, de la cámara al disco, girando de $\mathbf e_1$ a $\mathbf e_2$. El fotón real hace el camino contrario, así que su momento angular es

$$\frac{\mathbf L}{E} = -\,b\,(\mathbf e_1\times\mathbf e_2), \qquad b = \frac{r_0\sin\alpha}{\sqrt{1-2/r_0}}$$

Con el disco girando en sentido antihorario visto desde $+z$, y llamando

$$\texttt{giro} = b\,(\mathbf e_1\times\mathbf e_2)_z = b\,(e_{1x}e_{2y} - e_{1y}e_{2x})$$

queda

$$\boxed{g = \frac{\sqrt{1-3/r}}{\sqrt{1-2/r_0}\,\left(1+r^{-3/2}\,\texttt{giro}\right)}}$$

**Comprobación:** con la cámara en $+x$, un píxel a la izquierda mira hacia $-y$, así que $\mathbf e_2 = -\hat y$ y `giro` es negativo. Sale $g$ mayor: el lado izquierdo se acerca y brilla más, como fija `CONVENCIONES.md`.

## 7.3 Los dos efectos por separado

$g$ se parte exactamente en dos factores, para poder apagarlos con los interruptores:

$$g = g_{\text{grav}}\; g_{\text{dop}}, \qquad g_{\text{grav}} = \sqrt{\frac{1-2/r}{1-2/r_0}}, \qquad g_{\text{dop}} = \frac{1}{1+r^{-3/2}\,\texttt{giro}}\sqrt{\frac{1-3/r}{1-2/r}}$$

- $g_{\text{grav}}$ es el corrimiento entre dos observadores quietos (`u_corrimiento_grav`).
- $g_{\text{dop}}$ es el Doppler de la relatividad especial, con $v = 1/\sqrt{r-2}$; la raíz es $\sqrt{1-v^2}$ (`u_doppler`).

El factor de un efecto apagado vale 1.

De canto y desde muy lejos, en los puntos donde el gas va directo hacia la cámara o en sentido contrario:

| $r$ | $g$ al alejarse | $g$ al acercarse |
|---|---|---|
| 6 | 0,471 | 1,414 |
| 10 | 0,618 | 1,294 |
| 20 | 0,746 | 1,206 |

## 7.4 Intensidad y color observados

$I_\nu/\nu^3$ se conserva a lo largo del rayo. Sumando todas las frecuencias,

$$\boxed{I_{\text{obs}} = g^4\,I_{\text{em}}}$$

y un cuerpo negro a temperatura $T$ se ve como un cuerpo negro a temperatura $gT$. En $r = 6$, el cociente entre los dos lados es $(1{,}414/0{,}471)^4 = 81$.

El color del disco es entonces

```
Tobs  = g · T(r)
color = colorTemperatura(Tobs) · (Tobs / Tmax)^4
```

`colorTemperatura` da solo el tono, con luminancia 1 (§7.5). El brillo usado es la energía total y no solo la parte visible: es una aproximación.

## 7.5 Tabla de color

Espectro de Planck, con $\lambda$ en nanómetros y $T$ en kelvin:

$$B(\lambda, T) \propto \frac{\lambda^{-5}}{\exp\left(\dfrac{1{,}438777\cdot10^7}{\lambda T}\right) - 1}$$

Se multiplica por las funciones de color CIE 1931, en la aproximación de Wyman, Sloan y Shirley (2013), y se suma de 360 a 830 nm de 1 en 1. Con $G(\lambda;\mu,\sigma_1,\sigma_2) = \exp\left[-\tfrac12\left(\tfrac{\lambda-\mu}{\sigma}\right)^2\right]$, donde $\sigma = \sigma_1$ si $\lambda < \mu$ y $\sigma_2$ si no:

```
x = 1.056·G(599.8, 37.9, 31.0) + 0.362·G(442.0, 16.0, 26.7) − 0.065·G(501.1, 20.4, 26.2)
y = 0.821·G(568.8, 46.9, 40.5) + 0.286·G(530.9, 16.3, 31.1)
z = 1.217·G(437.0, 11.8, 36.0) + 0.681·G(459.0, 26.0, 13.8)
```

Se divide $(X, Y, Z)$ entre $Y$ y se pasa a RGB lineal:

```
R =  3.2406·X − 1.5372·Y − 0.4986·Z
G = −0.9689·X + 1.8758·Y + 0.0415·Z
B =  0.0557·X − 0.2040·Y + 1.0570·Z
```

Los negativos se ponen a 0 y se divide entre la luminancia $0{,}2126R + 0{,}7152G + 0{,}0722B$.

Esta tabla es el único sitio del proyecto con unidades físicas (nm y K).

## 7.6 El cielo visto desde la cámara

Por el mismo motivo, una cámara quieta ve la luz del cielo con $g = 1/\sqrt{1-2/r_0}$. Con `u_corrimiento_grav` activo, el cielo se multiplica por $g^4 = (1-2/r_0)^{-2}$: 1,15 en $r_0 = 30$ y 9 en $r_0 = 3$. El cambio de tono de las estrellas no se representa.

## 7.7 Validación

En los cruces con $r > 6$ de los 200 rayos de `06-disco.md`, $g$ se calculó también sin usar `giro` ni cantidades conservadas: con la dirección local del fotón en la integración 3D y la fórmula del Doppler de la relatividad especial. La mayor diferencia relativa fue de $4\cdot10^{-11}$, lo que confirma también el signo.

La aproximación de color da, a 6500 K, las coordenadas cromáticas correctas (0,3135; 0,3237), y a 2856 K se desvía 0,0012.
