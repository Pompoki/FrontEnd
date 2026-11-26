import { ArrowRight, Clock3, Sparkles } from 'lucide-react'
import type { RoomBundle } from '../types/app'
import { ConfidenceBadge } from './ConfidenceBadge'
import { formatTime, relativeMinutes } from './format'

export function PredictionCard({ bundle }: { bundle: RoomBundle }) {
  const prediction = bundle.prediction
  if (!prediction) return <section className="panel prediction-panel"><h2>Próxima llegada</h2><p className="empty-note">La IA aún está aprendiendo tu rutina: necesita unos días de datos.</p></section>
  const arrival = new Date(prediction.predicted_arrival)
  const start = new Date(prediction.precool_start_at)
  const preCoolingNow = start <= new Date(bundle.reading.created_at)
  return (
    <section className="panel prediction-panel">
      <div className="section-kicker"><Sparkles size={15} /> PREDICCIÓN DE LA IA</div>
      <div className="arrival-line"><div><span className="muted-label">Próxima llegada</span><div className="arrival-time">{formatTime(arrival)}</div></div><div className="countdown"><Clock3 size={16} /><span>{relativeMinutes(arrival, new Date(bundle.reading.created_at))}</span></div></div>
      <div className="prediction-meta"><ConfidenceBadge confidence={prediction.confidence} /><span className="pre-cool-note"><span className="color-dot cold-dot" /> {preCoolingNow ? 'El AC se está pre-enfriando desde las' : 'El AC se prenderá a las'} <strong>{formatTime(start)}</strong> ({prediction.estimated_cooling_minutes} min antes)</span></div>
      <div className="prediction-track"><span style={{ left: '12%' }} /><ArrowRight size={15} /></div>
    </section>
  )
}