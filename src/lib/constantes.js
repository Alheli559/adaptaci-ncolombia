// Constantes del dashboard: preguntas de la guía, niveles y temas.
export const EMPRESAS = ['Friopacking', 'Frioteam', 'Coldtainer', 'Friopacking Colombia'];
export const MESES = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'set.', 'oct.', 'nov.', 'dic.'];
export const META = 4;
export const ARC = 282.7;
export const REALIZADO = ['Alhelí Carrasco', 'Patricia Clausen'];
export const NIVELES = ['Muy buena adaptación', 'Buena adaptación', 'Adaptación en proceso', 'Riesgo medio', 'Riesgo alto'];
export const EMOJI = { 1: '😞', 2: '🙁', 3: '😐', 4: '🙂', 5: '😄' };
export const TONO = { pos: { i: '✓', l: 'Positivo' }, neu: { i: '–', l: 'Sugerencia' }, info: { i: '·', l: 'Informativo' }, neg: { i: '!', l: 'Por mejorar' }, '': { i: '?', l: 'Sin clasificar' } };
// Guía de seguimiento de adaptación en Colombia: 1 = Muy mal … 5 = Muy bien.
export const ESCALA_L = { 1: 'Muy mal', 2: 'Mal', 3: 'Regular', 4: 'Bien', 5: 'Muy bien' };
// [indicador, pregunta, qué mide]
export const ESCALA = [
  ['Bienestar general', '¿Cómo te has sentido desde que llegaste a Colombia?', 'Cómo se siente con la experiencia en conjunto desde su llegada.'],
  ['Adaptación al trabajo', '¿Cómo te has sentido al adaptarte a la forma de trabajar en el proyecto?', 'Cómo se siente con el ritmo, las tareas y la dinámica del proyecto.'],
  ['Integración con el equipo', '¿Cómo te has sentido con el equipo con el que trabajas allá?', 'Cómo percibe el trato y la colaboración con sus compañeros.'],
  ['Apoyo de la jefatura', '¿Cómo te has sentido con el acompañamiento de tu jefatura?', 'Cómo percibe la orientación y el respaldo que recibe.'],
  ['Adaptación personal', '¿Cómo te has sentido viviendo en Colombia durante este tiempo?', 'Cómo lleva su rutina fuera del trabajo, como el alojamiento, los traslados o estar lejos de su familia.'],
];
export const ABIERTAS = [
  ['Aspectos positivos', '¿Qué es lo que más te ha gustado de tu experiencia en Colombia?', 'Qué valora de su experiencia.'],
  ['Principal dificultad', '¿Qué ha sido lo más difícil para ti desde que llegaste, dentro o fuera del trabajo?', 'Qué situación le ha costado más.'],
  ['Intención de continuar', 'Si se diera la posibilidad de quedarte más tiempo en Colombia, ¿te gustaría continuar? ¿Qué influiría en tu decisión?', 'Si quiere extender su asignación y qué motivos o condiciones influyen en su decisión.'],
  ['Necesidades de apoyo', '¿Qué apoyo te gustaría recibir de Capital Humano o de tu jefatura durante tu estancia?', 'Qué ayuda concreta le facilitaría su estancia.'],
];
export const N_ESC = ESCALA.length;
export const N_ABI = ABIERTAS.length;
export const TEMAS = ['Acompañamiento de jefatura', 'Adaptación al trabajo', 'Alimentación', 'Alojamiento y vivienda', 'Ambiente laboral', 'Apoyo de Capital Humano', 'Apoyo del equipo', 'Aprendizaje y experiencia', 'Carga de trabajo', 'Clima y entorno', 'Comunicación', 'Condiciones económicas', 'Cultura y costumbres', 'Distancia de la familia', 'Integración con el equipo', 'Línea de carrera', 'Motivación', 'Seguridad', 'Sin observaciones', 'Traslados y transporte', 'Trámites y documentos'];
