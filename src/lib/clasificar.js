/* ---------- clasificación automática de verbatims (por palabras clave) ---------- */
export const sinTilde = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const TEMA_KW = [
  ['Alojamiento y vivienda', ['alojamiento', 'vivienda', 'departamento', 'apartamento', 'habitacion', 'cuarto', 'hospedaje', 'arriendo', 'alquiler', 'casa', 'hotel']],
  ['Traslados y transporte', ['traslado', 'transporte', 'movilidad', 'bus', 'taxi', 'vuelo', 'viaje', 'trafico', 'desplaz', 'movilizar']],
  ['Alimentación', ['comida', 'alimentacion', 'almuerzo', 'desayuno', 'cena', 'restaurante', 'gastronomia', 'comer', 'sabor']],
  ['Distancia de la familia', ['familia', 'hijo', 'hija', 'esposa', 'esposo', 'pareja', 'padres', 'mama', 'papa', 'extran', 'lejos de', 'nostalgia', 'soledad', 'solo ']],
  ['Clima y entorno', ['clima', 'calor', 'frio', 'altura', 'lluvia', 'ciudad', 'paisaje', 'lugar', 'entorno']],
  ['Cultura y costumbres', ['cultura', 'costumbre', 'acento', 'forma de hablar', 'colombian', 'gente', 'amabilidad', 'cordial', 'idioma']],
  ['Seguridad', ['seguridad', 'inseguro', 'peligro', 'robo', 'miedo', 'cuidado']],
  ['Trámites y documentos', ['tramite', 'documento', 'visa', 'permiso', 'migracion', 'cedula', 'pasaporte', 'seguro', 'contrato', 'banco', 'cuenta']],
  ['Condiciones económicas', ['sueldo', 'pago', 'viatico', 'bono', 'dinero', 'costo', 'gasto', 'caro', 'economic', 'compensacion', 'tipo de cambio']],
  ['Acompañamiento de jefatura', ['jefe', 'jefa', 'jefatura', 'lider', 'supervisor', 'coordinador', 'gerente']],
  ['Apoyo de Capital Humano', ['capital humano', 'rrhh', 'recursos humanos', 'seguimiento', 'acompanamiento', 'acompañamiento']],
  ['Adaptación al trabajo', ['proyecto', 'ritmo', 'tareas', 'funciones', 'metodologia', 'forma de trabajar', 'procedimiento', 'proceso', 'dinamica']],
  ['Carga de trabajo', ['carga', 'plazo', 'urgente', 'presion', 'horario', 'horas', 'turno', 'descanso', 'cansad', 'desgast', 'estres', 'pesado']],
  ['Comunicación', ['comunicacion', 'mensajes', 'coordin', 'reuniones', 'reunion', 'informacion']],
  ['Línea de carrera', ['crecer', 'crecimiento', 'linea de carrera', 'desarrollo', 'continuar', 'quedarme', 'extender', 'ampliar', 'largo plazo', 'oportunidad']],
  ['Aprendizaje y experiencia', ['aprend', 'experiencia', 'conocimiento', 'practica', 'capacit']],
  ['Ambiente laboral', ['ambiente', 'compañerismo', 'companerismo', 'clima laboral']],
  ['Apoyo del equipo', ['equipo', 'companeros', 'compañeros', 'apoyo', 'ayud', 'dispuest', 'predispuest']],
  ['Motivación', ['motiv', 'comprometid', 'ganas', 'me gusta', 'retos', 'contento', 'feliz']]
];
export const SUGERENCIA_KW = ['seria util', 'me gustaria', 'propongo', 'ayudaria', 'deberia', 'sugiero', 'quisiera', 'podria evaluarse', 'recomiendo', 'necesitaria', ' que se ', 'convendria'];
export const NEG_KW = [' no ', 'falta', 'faltan', 'demor', 'tardaron', 'problema', 'dificil', 'dificult', 'preocupa', 'estres', 'presion', 'acumul', 'retrabajo', 'incomod', ' sin ', 'nadie', ' poco ', 'aislad', 'cansad', 'desgast', ' mal ', 'confus', 'cambian', 'fallas', 'caos', 'pesado', 'declive', 'insegur', 'reducido', 'perderse', 'alcen la voz'];
export const POS_KW = ['apoyo', 'ayud', 'agradable', 'bien', 'aprendi', 'he aprendido', 'confianza', 'buen', 'compañerismo', 'companerismo', 'me gusta', 'motivad', 'claras', 'libertad', 'valoro', 'apertura', 'dispuest', 'predispuest', 'comprometido', 'a tiempo', 'rapido', 'integrado', 'seguridad', 'ganas'];
export function temaAuto(t) {
  const s = ' ' + sinTilde(t) + ' '; let best = null, max = 0;
  TEMA_KW.forEach(([tema, kws]) => { const n = kws.filter(k => s.indexOf(sinTilde(k)) >= 0).length; if (n > max) { max = n; best = tema; } });
  return best || 'Otros';
}
export function tonoAuto(t) {
  const s = ' ' + sinTilde(t) + ' ';
  const neg = NEG_KW.filter(k => s.indexOf(k) >= 0).length; const pos = POS_KW.filter(k => s.indexOf(sinTilde(k)) >= 0).length;
  if (/^ ?(necesito seguir|debo seguir|debo continuar|solo debo|sigo |entiendo que|me apoyo|mi jefe comento|mi jefa comento|espero |quiero |mi objetivo|soy |llegue con|mi prioridad|actualmente estoy|estoy armando|ninguna dificultad|no tengo observaciones)/.test(s) && neg <= 1) return 'info';
  if (SUGERENCIA_KW.some(k => s.indexOf(k) >= 0) && neg <= 1) return 'neu';
  if (/^ ?(por el momento|por ahora|hasta el momento|hasta ahora)/.test(s) && neg <= 1) return s.trim().split(/\s+/).length <= 8 ? 'info' : 'pos';
  if (neg > pos) return 'neg';
  if (pos > neg) return 'pos';
  return neg ? 'neg' : 'info';
}
// Oculta nombres de personas en las frases que se muestran en el dashboard (el texto guardado no cambia).
export const NOMBRES = ['Persona_ejemplo'];
export const NO_NOMBRE = new Set(['colombia','perú','peru','lima','bogotá','bogota','medellín','medellin','cali','barranquilla','cartagena','capital','humano','rrhh','friopacking','frioteam','coldtainer','grupo','excel','teams','outlook','word','whatsapp','google','ia','erp','ti']);
export const reNombres = new RegExp('(^|[^\\p{L}])(' + NOMBRES.join('|') + ')(?![\\p{L}])', 'gu');
export function tieneNombre(t) { reNombres.lastIndex = 0; return reNombres.test(t) || /[\p{Ll},]\s[\p{Lu}][\p{Ll}]+/u.test(t.replace(/[\p{Lu}][\p{Ll}]+/gu, w => (NO_NOMBRE.has(w.toLowerCase()) ? w.toLowerCase() : w))); }
export function anonimizar(t) {
  return String(t).replace(reNombres, (m, pre) => pre + 'una persona')
    .replace(/([\p{Ll},]\s)([\p{Lu}][\p{Ll}]+)/gu, (m, pre, w) => (NO_NOMBRE.has(w.toLowerCase()) ? m : pre + 'una persona'));
}

// Divide una respuesta en frases (por punto, punto y coma o viñetas) y clasifica cada una.
export function clasificar(texto, p) {
  const partes = String(texto || '').replace(/\r/g, '').split(/(?<=[.;!?])\s+|\n+|\s*[•·]\s*|\s+-\s+/).map(x => x.trim().replace(/^[-–•\s]+/, '')).filter(x => x.split(/\s+/).length >= 4);
  // Una frase que depende de la anterior («Todo esto…», «Eso…», «Por eso…») o que es muy corta se une a la anterior para no perder el contexto.
  const unidas = [];
  partes.forEach(f => {
    const s = sinTilde(f); const dependiente = /^(todo esto|todo eso|esto|eso|ello|esta situacion|por eso|por ello|lo cual|lo que|asi que|ademas|tambien)\b/.test(s);
    if (unidas.length && (dependiente || f.split(/\s+/).length < 7)) unidas[unidas.length - 1] += ' ' + f; else unidas.push(f);
  });
  const frases = unidas.length ? unidas : (String(texto || '').trim() ? [String(texto).trim()] : []);
  return frases.map(f => ({ p, texto: f, tema: temaAuto(f), tono: tonoAuto(f) }));
}

