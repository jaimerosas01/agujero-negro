#version 300 es
precision highp float;

// Resplandor de camara: efecto de imagen, sin fisica.
// Filtro dual de Kawase: bajar con 5 muestras y subir con 8.
// Modo 0: bajar; modo 1: subir; modo 2: sumar el nivel 0 y dividir.

uniform sampler2D u_entrada;
uniform sampler2D u_extra;
uniform vec2 u_tamano;
uniform vec2 u_texel;
uniform int u_modo;
uniform float u_divisor;

out vec4 colorSalida;

vec3 leer(vec2 uv) {
  return texture(u_entrada, uv).rgb;
}

// Las esquinas van a un texel entero de la entrada: asi cada muestra promedia
// cuatro texeles y el halo acompana a un punto que se mueve, sin saltos.
vec3 bajar(vec2 uv) {
  vec3 suma = leer(uv) * 4.0;
  suma += leer(uv + vec2(-u_texel.x, -u_texel.y));
  suma += leer(uv + vec2(u_texel.x, -u_texel.y));
  suma += leer(uv + vec2(-u_texel.x, u_texel.y));
  suma += leer(uv + vec2(u_texel.x, u_texel.y));
  return suma / 8.0;
}

vec3 subir(vec2 uv) {
  vec2 mitad = u_texel * 0.5;
  vec3 suma = leer(uv + vec2(-mitad.x * 2.0, 0.0));
  suma += leer(uv + vec2(-mitad.x, mitad.y)) * 2.0;
  suma += leer(uv + vec2(0.0, mitad.y * 2.0));
  suma += leer(uv + vec2(mitad.x, mitad.y)) * 2.0;
  suma += leer(uv + vec2(mitad.x * 2.0, 0.0));
  suma += leer(uv + vec2(mitad.x, -mitad.y)) * 2.0;
  suma += leer(uv + vec2(0.0, -mitad.y * 2.0));
  suma += leer(uv + vec2(-mitad.x, -mitad.y)) * 2.0;
  return suma / 12.0;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_tamano;
  if (u_modo == 0) {
    colorSalida = vec4(bajar(uv), 1.0);
  } else if (u_modo == 1) {
    colorSalida = vec4(subir(uv), 1.0);
  } else {
    vec3 suma = texture(u_extra, uv).rgb + subir(uv);
    colorSalida = vec4(suma / u_divisor, 1.0);
  }
}
