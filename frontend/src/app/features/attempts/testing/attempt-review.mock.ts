// DATOS SIMULADOS (issue #18, fase 1). Solo para pruebas y para la vista previa de desarrollo.
// No son una respuesta de la API ni deben importarse desde código de producción.
import { AttemptResultDetail, QuestionResult } from '../models/attempt-review.model';

/** `respuestas`: [texto, esCorrecta, seleccionada]. La corrección sigue la regla D-01. */
function question(
  preguntaId: number, enunciado: string, puntuacion: number, explicacion: string | null,
  respuestas: [string, boolean, boolean][],
): QuestionResult {
  const respuestasResult = respuestas.map(([texto, esCorrecta, seleccionada], index) => ({
    id: preguntaId * 10 + index + 1, texto, esCorrecta, seleccionada,
  }));
  // Regla D-01: acierta solo si lo marcado coincide exactamente con lo correcto.
  const acertada = respuestasResult.every((answer) => answer.esCorrecta === answer.seleccionada);
  return { preguntaId, enunciado, explicacion, puntuacion, acertada, puntosObtenidos: acertada ? puntuacion : 0, respuestas: respuestasResult };
}

export const MOCK_ATTEMPT: AttemptResultDetail = {
  id: 501,
  testId: 8,
  testNombre: 'Constitución y Régimen Local',
  fechaRealizacion: '2026-12-17T18:42:00Z',
  tiempoEmpleadoSegundos: 1458,
  puntuacionObtenida: 4.5,
  puntuacionMaxima: 8,
  notaSobreDiez: 5.63,
  preguntas: [
    question(1, 'Según el artículo 137 de la Constitución, el Estado se organiza territorialmente en:', 1,
      'Art. 137 CE: municipios, provincias y Comunidades Autónomas, que gozan de autonomía para la gestión de sus intereses.', [
        ['Municipios, provincias y Comunidades Autónomas', true, true],
        ['Municipios, comarcas y provincias', false, false],
        ['Provincias y Comunidades Autónomas', false, false],
        ['Municipios, islas y provincias', false, false],
      ]),
    question(2, '¿Qué órganos existen en todos los ayuntamientos, según la Ley 7/1985?', 1.5,
      'Art. 20.1.a) LBRL: Alcalde, Tenientes de Alcalde y Pleno existen en todos los ayuntamientos. La Junta de Gobierno Local solo es obligatoria en municipios de más de 5.000 habitantes.', [
        ['El Alcalde', true, true],
        ['Los Tenientes de Alcalde', true, false],
        ['El Pleno', true, true],
        ['La Junta de Gobierno Local', false, true],
      ]),
    question(3, '¿Quién convoca y preside las sesiones del Pleno del Ayuntamiento?', 1,
      'Art. 21.1.c) LBRL: corresponde al Alcalde convocar y presidir las sesiones del Pleno.', [
        ['El Alcalde', true, false],
        ['El Secretario del Ayuntamiento', false, false],
        ['El concejal de mayor edad', false, false],
        ['El Teniente de Alcalde de mayor edad', false, false],
      ]),
    // Sin explicación: la pantalla no debe mostrar el bloque «Explicación».
    question(4, 'Indica los requisitos para ser elector en las elecciones municipales:', 1.5, null, [
      ['Ser mayor de edad', true, true],
      ['Estar inscrito en el censo electoral', true, true],
      ['Ser contribuyente del municipio', false, false],
    ]),
    question(5, '¿Cuál es la duración del mandato de los concejales?', 1,
      'Art. 42 LOREG: los concejales se eligen por un mandato de cuatro años.', [
        ['Tres años', false, false],
        ['Cuatro años', true, false],
        ['Cinco años', false, true],
      ]),
    question(6, '¿Qué norma regula el régimen electoral general?', 2, '   ', [
      ['Ley Orgánica 5/1985', true, true],
      ['Ley 7/1985', false, false],
    ]),
  ],
};

/** Intento con `count` preguntas (todas acertadas) para probar el «Ver más». */
export function attemptWithQuestions(count: number): AttemptResultDetail {
  const preguntas = Array.from({ length: count }, (_, i) =>
    question(i + 1, `Pregunta de relleno ${i + 1}`, 1, null, [['Correcta', true, true], ['Incorrecta', false, false]]));
  return { ...MOCK_ATTEMPT, puntuacionObtenida: count, puntuacionMaxima: count, notaSobreDiez: 10, preguntas };
}
