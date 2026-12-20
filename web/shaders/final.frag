#version 300 es
precision highp float;

// De luz lineal a pantalla: suma el resplandor, comprime los brillos altos y
// aplica la gamma.

uniform sampler2D u_imagen;
uniform sampler2D u_resplandor;
uniform vec2 u_resolucion;

const float INTENSIDAD_RESPLANDOR = 0.35;

out vec4 colorSalida;

void main() {
  vec3 color = texelFetch(u_imagen, ivec2(gl_FragCoord.xy), 0).rgb;
  color += INTENSIDAD_RESPLANDOR * texture(u_resplandor, gl_FragCoord.xy / u_resolucion).rgb;
  // Curva filmica (Narkowicz, ajuste de ACES): mas contraste que 1 - exp(-x).
  color = clamp(color * (2.51 * color + 0.03) / (color * (2.43 * color + 0.59) + 0.14), 0.0, 1.0);
  color = pow(color, vec3(1.0 / 2.2));
  // Un ruido menor que un nivel de 8 bits evita escalones en los degradados.
  float azar = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  colorSalida = vec4(color + (azar - 0.5) / 255.0, 1.0);
}
