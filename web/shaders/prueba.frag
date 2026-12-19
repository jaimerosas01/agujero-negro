#version 300 es
precision highp float;

uniform vec2 u_resolucion;
uniform float u_camara_r;
uniform float u_camara_inclinacion;
uniform float u_camara_acimut;
uniform float u_fov;

out vec4 color;

void main() {
  float sinInclinacion = sin(u_camara_inclinacion);
  float cosInclinacion = cos(u_camara_inclinacion);
  float sinAcimut = sin(u_camara_acimut);
  float cosAcimut = cos(u_camara_acimut);

  vec3 radial = vec3(
    sinInclinacion * cosAcimut,
    sinInclinacion * sinAcimut,
    cosInclinacion
  );
  vec3 adelante = -radial;
  vec3 derecha = vec3(-sinAcimut, cosAcimut, 0.0);
  vec3 arriba = vec3(
    -cosInclinacion * cosAcimut,
    -cosInclinacion * sinAcimut,
    sinInclinacion
  );

  float escala = tan(u_fov / 2.0);
  float x = (2.0 * gl_FragCoord.x / u_resolucion.x - 1.0)
    * (u_resolucion.x / u_resolucion.y) * escala;
  float y = (2.0 * gl_FragCoord.y / u_resolucion.y - 1.0) * escala;
  vec3 n = normalize(adelante + x * derecha + y * arriba);

  color = vec4(0.5 + 0.5 * n, 1.0);
}
