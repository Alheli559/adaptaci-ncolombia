import { useState } from 'react'
import { fmt, hoy, nivelAuto, prom, r1, sx, tiempoEn } from '../lib/utils'
import { META, NIVELES } from '../lib/constantes'
import { IconPlus } from './Icons'
import { descargarInforme } from '../lib/informe'
import Confirmar from './Confirmar'

// Ficha de cada colaborador en Colombia con su one to one de adaptación (uno por colaborador).
export default function Colaboradores({ data, c, fSel, puedeEditar, puedeBorrar, onBorrar, onNuevo, onEditar, onEncuesta }) {
  const [q, setQ] = useState('')
  const [borrando, setBorrando] = useState(null) // colaborador que se va a eliminar
  const [busy, setBusy] = useState(false)
  const [errBorrar, setErrBorrar] = useState('')
  const eliminar = async () => {
    setBusy(true); setErrBorrar('')
    const msg = await onBorrar(borrando.id)
    setBusy(false)
    if (msg) setErrBorrar('No se pudo eliminar: ' + msg); else setBorrando(null)
  }
  const ql = q.trim().toLowerCase()
  const lista = c.colabsF
    .filter(x => !ql || x.nombre.toLowerCase().indexOf(ql) >= 0)
    .sort((a, b) => (b.fechaLlegada || '').localeCompare(a.fechaLlegada || ''))

  return (
    <div style={sx('display:flex;flex-direction:column;gap:16px')}>
      <div style={sx('display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center')}>
        <input className="inp" style={{ maxWidth: 320 }} placeholder="Buscar colaborador" aria-label="Buscar colaborador" value={q} onChange={e => setQ(e.target.value)} />
        <div style={sx('display:flex;gap:8px;flex-wrap:wrap')}>
          {puedeEditar && <button className="btn pri" onClick={onNuevo}><IconPlus />Nuevo colaborador</button>}
        </div>
      </div>
      {lista.length ? lista.map(col => {
        const e = data.encuestas.find(x => x.colabId === col.id)
        const p = e ? prom(e.r) : null
        const bajo = p !== null && r1(p) < META
        const nv = e ? nivelAuto(e.r) : ''
        return (
          <article className="card colcard" key={col.id}>
            <div style={sx('display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap')}>
              <div style={sx('display:flex;flex-direction:column;gap:2px')}>
                <span className="disp" style={sx('font-size:19px;font-weight:700;color:#0a1e64')}>{col.nombre}</span>
                <span className="muted" style={sx('font-size:13px')}>{[col.cargo, col.proyecto, col.empresa].filter(Boolean).join(' · ')} · Llegada a Colombia: {fmt(col.fechaLlegada)}{tiempoEn(col.fechaLlegada, hoy()) && <> · Tiempo en Colombia: <b style={{ color: '#003893' }}>{tiempoEn(col.fechaLlegada, hoy())}</b></>}</span>
              </div>
              <span className={'chip ' + (e ? 'ok' : 'nd')}>{e ? 'One to one realizado' : 'Pendiente'}</span>
            </div>
            <div style={sx('display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap')}>
              <div className="tline" style={{ flex: '1 1 300px', maxWidth: 460 }}>
                {e ? (
                  <button className="tstep done" onClick={() => onEncuesta(col.id)}>
                    <span className="tdotc">✓</span><span className="tst">One to one</span>
                    <span className="tsd">{fmt(e.fecha)}{e.tiempo ? ' · ' + e.tiempo + ' en Colombia' : ''}</span>
                    <span className={'vpill' + (bajo ? ' low' : '')} style={{ justifySelf: 'start' }}>{p === null ? '—' : p.toFixed(1)}</span>
                    {nv && <span className={'nchip n' + NIVELES.indexOf(nv)}>{nv}</span>}
                  </button>
                ) : puedeEditar ? (
                  <button className="tstep" onClick={() => onEncuesta(col.id)}><span className="tdotc" /><span className="tst">One to one</span><span className="tsl">Pendiente · registrar →</span></button>
                ) : (
                  <div className="tstep ro"><span className="tdotc" /><span className="tst">One to one</span><span className="tsl">Pendiente</span></div>
                )}
              </div>
              <div style={sx('display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-left:auto')}>
                {puedeEditar && e && <button className="btn sm" onClick={() => descargarInforme(col, [e])}>Descargar informe</button>}
                {puedeEditar && <button className="btn sm" onClick={() => onEditar(col)}>Editar datos</button>}
                {puedeBorrar && <button className="btn sm danger" onClick={() => { setErrBorrar(''); setBorrando(col) }}>Eliminar</button>}
              </div>
            </div>
          </article>
        )
      }) : <div className="card" style={{ padding: 24 }}><span className="muted">No hay colaboradores con los filtros actuales. Registra un colaborador para empezar.</span></div>}
      {borrando && (
        <Confirmar titulo="¿Eliminar este colaborador?" texto={'Se eliminará la ficha de ' + borrando.nombre + ' y su encuesta. Esta acción no se puede deshacer.'}
          busy={busy} error={errBorrar} onCancelar={() => setBorrando(null)} onConfirmar={eliminar} />
      )}
    </div>
  )
}
