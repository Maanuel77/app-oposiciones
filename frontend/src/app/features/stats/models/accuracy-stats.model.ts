export interface TipoPrecision {
  total: number;
  aciertos: number;
  precision: number;
}

export interface AccuracyBreakdown {
  total: number;
  aciertos: number;
  fallos: number;
  blancos: number;
  porcentajeAciertos: number;
  porcentajeFallos: number;
  porcentajeBlancos: number;
  simples: TipoPrecision;
  multiples: TipoPrecision;
}
