import { MESES } from './constantes'

// Convierte un texto de estilos CSS ("a:b;c:d") en el objeto que pide React.
export function sx(texto) {
  const out = {}
  texto.split(';').forEach(d => {
    const i = d.indexOf(':')
    if (i < 0) return
    const k = d.slice(0, i).trim()
    out[k.startsWith('--') ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = d.slice(i + 1).trim()
  })
  return out
}

export function addDays(iso, n) {
  const d = new Date(iso + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
export function fmt(iso) {
  if (!iso) return '—'
  const p = iso.split('-')
  return Number(p[2]) + ' ' + MESES[Number(p[1]) - 1] + ' ' + p[0]
}
// «Tiempo en Colombia» a partir de la fecha de llegada y la fecha de la entrevista (p. ej. «3 meses y 5 días»).
export function tiempoEn(llegada, fecha) {
  if (!llegada || !fecha || fecha < llegada) return ''
  const a = new Date(llegada + 'T00:00:00Z'), b = new Date(fecha + 'T00:00:00Z')
  let m = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth()
  let aux = new Date(a); aux.setUTCMonth(aux.getUTCMonth() + m)
  if (aux > b) { m -= 1; aux = new Date(a); aux.setUTCMonth(aux.getUTCMonth() + m) }
  const d = Math.round((b - aux) / 86400000)
  const partes = []
  if (m) partes.push(m + (m === 1 ? ' mes' : ' meses'))
  if (d || !m) partes.push(d + (d === 1 ? ' día' : ' días'))
  return partes.join(' y ')
}
export function hoy() {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
export function prom(arr) {
  const v = arr.filter(x => typeof x === 'number')
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
}
export const r1 = x => Math.round(x * 10) / 10
export const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0)
export const uniq = arr => Array.from(new Set(arr.filter(Boolean))).sort((a, b) => a.localeCompare(b, 'es'))

// Nivel de adaptación según el promedio de la encuesta (mismos rangos que TalentFlow).
export function nivelAuto(r) {
  const p = prom(r || [])
  if (p === null) return ''
  const v = r1(p)
  return v >= 4.5 ? 'Muy buena adaptación' : v >= 4 ? 'Buena adaptación' : v >= 3 ? 'Adaptación en proceso' : v >= 2 ? 'Riesgo medio' : 'Riesgo alto'
}