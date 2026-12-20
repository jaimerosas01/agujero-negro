# 9. La luz alrededor de un agujero que gira

Métrica de Kerr, con giro $a = J/M$ entre 0 y 0,99 y eje $+z$. El agujero gira en el mismo sentido que el disco (antihorario visto desde $+z$). Con $a = 0$ se recupera todo lo anterior.

Con giro, los rayos ya no van en un plano: el espacio arrastra la luz. Siguen existiendo tres cantidades conservadas, $E$, $L_z$ y la constante de Carter $Q$, y se usan

$$\xi = \frac{L_z}{E}, \qquad \eta = \frac{Q}{E^2}$$

En coordenadas de Boyer-Lindquist $(r, \theta, \phi)$, con $c = \cos\theta$ y $s = \sin\theta$:

$$\Sigma = r^2 + a^2c^2, \qquad \Delta = r^2 - 2r + a^2, \qquad r_+ = 1 + \sqrt{1-a^2} \ \text{(horizonte)}$$

## 9.1 Ecuaciones

Con el tiempo de Mino $\lambda$ ($d\lambda = E\,d\tau_{\text{afín}}/\Sigma$), las partes radial y angular se separan:

$$\left(\frac{dr}{d\lambda}\right)^2 = (r^2+a^2-a\xi)^2 - \Delta\left[\eta+(\xi-a)^2\right], \qquad \left(\frac{d\theta}{d\lambda}\right)^2 = \eta + a^2c^2 - \xi^2\frac{c^2}{s^2}$$

$$\frac{d\phi}{d\lambda} = \frac{\xi}{s^2} + \frac{a\,(2r-a\xi)}{\Delta}$$

Con $u = 1/r$, y derivando una vez para no tener raíces ni cambios de signo:

$$\boxed{u'' = (a^2-\xi^2-\eta)\,u + 3\left[(\xi-a)^2+\eta\right]u^2 - 2a^2\eta\,u^3}$$

El giro en $\phi$ se parte en dos. El primer término, junto con $\theta$, es el movimiento de un vector unitario $\mathbf n$; el segundo es el **arrastre** $\Phi$, un giro alrededor de $z$ que se aplica al final:

$$\boxed{\mathbf n'' = a^2n_z\,\hat{\mathbf z} - \left(|\mathbf n'|^2 + a^2n_z^2\right)\mathbf n}, \qquad \boxed{|\Phi'| = \frac{a\,u\,(2-a\xi u)}{1-2u+a^2u^2}}$$

Así no hay ninguna división entre $\sin\theta$, y los rayos que pasan por el eje no dan problemas.

## 9.2 Del píxel al rayo

Cámara quieta en $(r_0, \theta_0 = \text{inclinación})$, con $r_0 \ge 3$. El píxel mira en la dirección $(k_r, k_d, k_a)$: componentes hacia fuera (`radial`), hacia la `derecha` y hacia `arriba`. Con $\Sigma$, $\Delta$, $s$ y $c$ en la cámara:

$$N^2 = 1-\frac{2r_0}{\Sigma}, \qquad \chi = -\frac{k_d\sqrt\Delta}{N^2} - \frac{2ar_0s}{\Sigma N^2}, \qquad p = k_a\frac{\sqrt\Sigma}{N}$$

$$\xi = s\,\chi, \qquad \eta = p^2 - a^2c^2 + c^2\chi^2$$

El rayo se sigue **hacia atrás en el tiempo**. Estado inicial, con la cámara en acimut 0:

```
u  = 1/r0                  u' = −u²·kr·sqrt(Σ·Δ)/N
n  = (s, 0, c)             n' = (−c·p, −χ, s·p)
Φ  = 0                     Φ' = −a·u·(2 − a·ξ·u)/(1 − 2u + a²u²)
```

El signo menos de $\Phi'$ viene de ir hacia atrás. En $u''$ y $\mathbf n''$ no cambia nada.

## 9.3 Algoritmo

RK4 sobre las 9 variables $(u, u', \mathbf n, \mathbf n', \Phi)$, con paso

$$h = \frac{H}{|\mathbf n'| + 5\,|u'|}$$

$H = 0{,}002$ en la referencia y $0{,}05$ en el shader. Con $a = 0$ es el mismo paso que en `05-integracion.md`. Tras cada paso, en este orden:

1. **Captura:** si $u \ge \dfrac{1}{1{,}00005\,r_+}$, el rayo cae.
2. **Escape:** si $u \le 0$, se retrocede con $\delta = -u/u'$: cada variable $y$ pasa a $y + \delta\,y'$, con las derivadas en el punto nuevo. Se normaliza $\mathbf n$ y se gira $\Phi$ alrededor de $z$:

$$\mathbf d = (n_x\cos\Phi - n_y\sin\Phi,\ \ n_x\sin\Phi + n_y\cos\Phi,\ \ n_z)$$

3. Si no, se sigue. Más de 200 000 pasos en la referencia es un error.

Un acimut distinto de 0 solo gira $\mathbf d$ ese ángulo alrededor de $z$.

## 9.4 Borde de la sombra

Los rayos del borde se enrollan en órbitas de radio constante $r_f$, entre

$$r_{1,2} = 2\left[1+\cos\left(\tfrac23\arccos(\mp a)\right)\right]$$

y tienen

$$\xi_c = \frac{r_f^2(3-r_f) - a^2(r_f+1)}{a\,(r_f-1)}, \qquad \eta_c = \frac{r_f^3\left[4a^2 - r_f(r_f-3)^2\right]}{a^2(r_f-1)^2}$$

Un rayo con $(\xi, \eta) = (\xi_c(1-\varepsilon),\ \eta_c(1-\varepsilon)^2)$ cae y con $+\varepsilon$ escapa.

Para lanzarlo desde el ecuador ($\theta_0 = \pi/2$) hacia el agujero se despeja §9.2:

$$k_d = -\frac{N^2\xi + 2a/r_0}{\sqrt\Delta}, \qquad k_a = \frac{N\sqrt\eta}{r_0}, \qquad k_r = -\sqrt{1-k_d^2-k_a^2}$$

## 9.5 Validación

- 60 rayos al azar, con $a$ de 0 a 0,99, contra una integración de las ecuaciones de Hamilton hecha directamente con la métrica, sin usar $\xi$, $\eta$ ni $\lambda$: ninguna captura distinta. El error mediano en $\mathbf d$ es de $9\cdot10^{-6}$; los peores casos bajan a $2\cdot10^{-5}$ o menos al afinar el paso de la integración de contraste.
- Borde de la sombra: 66 de 66 rayos a $\pm2\cdot10^{-4}$ del borde, con $a$ = 0,3, 0,9 y 0,99, caen o escapan como deben.
- Con $a = 0$, la dirección final coincide con `fisica.js` hasta $10^{-10}$.
- Con $H = 0{,}05$, el error en $\mathbf d$ es como mucho $1{,}2\cdot10^{-5}$ y bastan 185 pasos en esos 60 rayos.
