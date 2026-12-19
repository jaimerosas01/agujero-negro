export function baseCamara(inclinacion, acimut) {
  const sinInclinacion = Math.sin(inclinacion);
  const cosInclinacion = Math.cos(inclinacion);
  const sinAcimut = Math.sin(acimut);
  const cosAcimut = Math.cos(acimut);

  const radial = [
    sinInclinacion * cosAcimut,
    sinInclinacion * sinAcimut,
    cosInclinacion
  ];

  return {
    radial,
    adelante: radial.map((componente) => -componente),
    derecha: [-sinAcimut, cosAcimut, 0],
    arriba: [
      -cosInclinacion * cosAcimut,
      -cosInclinacion * sinAcimut,
      sinInclinacion
    ]
  };
}

export function direccionPixel(px, py, ancho, alto, fov, base) {
  const escala = Math.tan(fov / 2);
  const x = (2 * px / ancho - 1) * (ancho / alto) * escala;
  const y = (2 * py / alto - 1) * escala;
  const direccion = [
    base.adelante[0] + x * base.derecha[0] + y * base.arriba[0],
    base.adelante[1] + x * base.derecha[1] + y * base.arriba[1],
    base.adelante[2] + x * base.derecha[2] + y * base.arriba[2]
  ];
  const modulo = Math.hypot(...direccion);

  return direccion.map((componente) => componente / modulo);
}
