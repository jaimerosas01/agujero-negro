# 3. La desviación de la luz

## 3.1 Primer orden

Para $b$ grande, $3u^2$ es una corrección pequeña. Escribimos $u = \sin\varphi/b + u_1$ y conservamos el primer orden:

$$u_1'' + u_1 = \frac{3\sin^2\varphi}{b^2} = \frac{3}{2b^2}\left(1 - \cos 2\varphi\right)$$

Con $u(0) = 0$ y $u'(0) = 1/b$, la solución es

$$u_1 = \frac{1}{2b^2}\left(3 + \cos 2\varphi - 4\cos\varphi\right)$$

El rayo vuelve al infinito en $\varphi = \pi + \Delta\varphi$, donde $u = 0$:

$$-\frac{\Delta\varphi}{b} + \frac{4}{b^2} = 0 \quad\Rightarrow\quad \boxed{\Delta\varphi \approx \frac{4}{b}}$$

## 3.2 Comparación con Newton

Una partícula newtoniana que pasa a velocidad $c$ se desvía $2/b$, la mitad. El cálculo newtoniano solo recoge el efecto de la curvatura del tiempo; la del espacio aporta otro tanto. El eclipse de 1919 apoyó el valor de Einstein.

## 3.3 Segundo orden y validación

El siguiente término es conocido (no se deriva aquí):

$$\Delta\varphi = \frac{4}{b} + \frac{15\pi}{4b^2} + O(b^{-3})$$

El error relativo de $4/b$ es por tanto $\approx 2{,}9/b$. Comprobado numéricamente: $3{,}1\,\%$ en $b = 100$ y $0{,}3\,\%$ en $b = 1000$. Con el segundo orden, el error en $b = 100$ baja al $0{,}11\,\%$.
