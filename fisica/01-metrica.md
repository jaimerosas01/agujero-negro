# 1. De la métrica a E y L

Unidades: $G = c = M = 1$. Trabajamos en el plano ecuatorial; por simetría esférica, basta con un plano.

## 1.1 Qué es una métrica

Es la regla que convierte cambios de coordenadas en distancias reales. En un plano, en polares:

$$ds^2 = dr^2 + r^2\,d\varphi^2$$

Sin gravedad, el tiempo entra con signo menos:

$$ds^2 = -dt^2 + dr^2 + r^2\,d\varphi^2$$

- $ds^2 < 0$: lo recorre un objeto con masa. Su reloj marca $d\tau$, con $d\tau^2 = -ds^2$.
- $ds^2 = 0$: lo recorre la luz.
- $ds^2 > 0$: nada puede recorrerlo.

Alrededor de un agujero negro, con $f = 1 - 2/r$:

$$ds^2 = -f\,dt^2 + \frac{dr^2}{f} + r^2\,d\varphi^2$$

## 1.2 Relojes quietos

Con $dr = d\varphi = 0$ queda

$$d\tau = \sqrt{1 - \frac{2}{r}}\;dt$$

En $r = 8$, un reloj quieto marca unos 52 minutos por cada hora lejana. Al acercarse a $r = 2$ el cociente tiende a cero.

Eso **no** significa que el tiempo se pare en el horizonte. La fórmula compara un reloj quieto con uno lejano, y en $r = 2$ no puede haber relojes quietos. Quien cae cruza en un tiempo propio finito. Lo que falla en $r = 2$ es la coordenada $t$, no el espacio-tiempo.

## 1.3 Caída libre

Entre dos sucesos, un objeto en caída libre sigue el camino en el que su reloj marca más tiempo (frente a caminos cercanos). Es una **geodésica**. Por eso un reloj lanzado al aire marca más que uno sujeto en la mano.

## 1.4 La métrica no depende de $t$: se conserva $E$

Tomamos dos tramos cortos y seguidos del camino, A y B, con duraciones $t_A$ y $t_B$. Fijamos los lugares y los extremos, y retrasamos un $\delta$ la hora del punto intermedio: $t_A \to t_A + \delta$ y $t_B \to t_B - \delta$.

De $\tau_A^2 = f_A t_A^2 - (\text{parte espacial})$ se obtiene

$$\delta\tau_A = \frac{f_A t_A}{\tau_A}\,\delta, \qquad \delta\tau_B = -\frac{f_B t_B}{\tau_B}\,\delta$$

En el máximo, $\delta\tau_A + \delta\tau_B = 0$, así que la cantidad vale lo mismo en los dos tramos, y por tanto en todo el camino:

$$\boxed{E = \left(1 - \frac{2}{r}\right)\frac{dt}{d\tau}}$$

Es la energía por unidad de masa medida desde lejos. La simetría entra al suponer que $f_A$ y $f_B$ no cambian al mover la hora.

## 1.5 La métrica no depende de $\varphi$: se conserva $L$

Mismo truco, pero ahora movemos el **ángulo** del punto intermedio: $\varphi_A \to \varphi_A + \delta$ y $\varphi_B \to \varphi_B - \delta$. En $\tau_A^2$ el ángulo aparece como $-r_A^2\varphi_A^2$, de modo que

$$\delta\tau_A = -\frac{r_A^2\varphi_A}{\tau_A}\,\delta, \qquad \delta\tau_B = +\frac{r_B^2\varphi_B}{\tau_B}\,\delta$$

y, al compensarse:

$$\boxed{L = r^2\,\frac{d\varphi}{d\tau}}$$

Es el momento angular por unidad de masa.

**Nombres.** Que cada simetría continua traiga una cantidad conservada es el teorema de Noether. La dirección en la que uno puede moverse sin que cambie la métrica es un **vector de Killing**: aquí, $\partial_t$ da $E$ y $\partial_\varphi$ da $L$.

## 1.6 La luz

Para la luz $d\tau = 0$ y no se puede dividir por $d\tau$. Se usa otro parámetro $\lambda$ (parámetro afín) que va numerando los puntos del rayo. El argumento del reloj ya no sirve, pero las simetrías son las mismas y las cantidades se conservan igual:

$$E = \left(1 - \frac{2}{r}\right)\frac{dt}{d\lambda}, \qquad L = r^2\,\frac{d\varphi}{d\lambda}$$

Cambiar la escala de $\lambda$ multiplica $E$ y $L$ por el mismo número, así que el camino del rayo solo depende del cociente:

$$\boxed{b = \frac{L}{E}}$$

Es el **parámetro de impacto**: la distancia a la que el rayo pasaría del centro si siguiera recto. Es el número que mueve todo el simulador.
