import { nivelAuto } from './utils'
import { clasificar } from './clasificar'
import { N_ABI } from './constantes'

const IDX = Array.from({ length: N_ABI }, (_, i) => i)

// Cada encuesta puede traer "v": varias frases textuales por pregunta abierta ({p, texto, tema}).
// "a" (texto de cada respuesta) y "t" (tema) se derivan de "v" cuando no vienen.
export function normalize(o) {
  o.encuestas.forEach(x => {
    x.seg = Number(x.seg);
    if (Array.isArray(x.v)) {
      x.v = x.v.filter(it => it && it.texto).map(it => ({ p: Number(it.p) || 0, texto: String(it.texto), tema: it.tema || '', tono: it.tono || '', id: it.id }));
      if (!x.a) x.a = IDX.map(p => x.v.filter(it => it.p === p).map(it => it.texto).join(' … '));
      if (!x.t) x.t = IDX.map(p => { const it = x.v.find(z => z.p === p); return it ? it.tema : ''; });
    }
    x.a = x.a || IDX.map(() => ''); x.t = x.t || IDX.map(() => '');
    // Respuestas sin frases clasificadas: se clasifican automáticamente.
    if (!Array.isArray(x.v) && x.a.some(Boolean)) x.v = [].concat(...x.a.map((txt, p) => clasificar(txt, p)));
    // Tono por respuesta (o). Con varias frases, se muestra el tono que más se repite en esa respuesta.
    if (!Array.isArray(x.o)) x.o = IDX.map(p => { if (!Array.isArray(x.v)) return ''; const c = { pos: 0, neu: 0, neg: 0, info: 0 }; x.v.filter(it => it.p === p && it.tono).forEach(it => c[it.tono]++); const best = ['neg', 'neu', 'pos'].sort((a, b) => c[b] - c[a])[0]; return c[best] ? best : ''; });
    ['realizadoPor', 'nivel', 'comentarios', 'acciones', 'alertas', 'respSeg', 'fechaProx', 'tiempo'].forEach(k => { if (x[k] == null) x[k] = ''; });
    // El nivel de adaptación se calcula siempre con el promedio de la encuesta.
    x.nivel = nivelAuto(x.r);
  });
  if (!Array.isArray(o.colaboradores)) o.colaboradores = [];
  const porId = {}; o.colaboradores.forEach(c => { porId[c.id] = c; });
  o.encuestas.forEach(x => {
    const col = porId[x.colabId];
    if (col) Object.assign(x, { nombre: col.nombre, empresa: col.empresa, proyecto: col.proyecto, cargo: col.cargo, fechaLlegada: col.fechaLlegada });
  });
  return o;
}
