import { ArrowUpRight, Snowflake } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { RoomBundle } from '../types/app'
import { TempProgress } from './TempProgress'
import { formatTime } from './format'

export function RoomCard({ bundle }: { bundle: RoomBundle }) {
  const { room, reading, ac, prediction, settings, occupied } = bundle
  const preparing = ac.reason === 'precooling'
  const arrival = prediction ? new Date(prediction.predicted_arrival) : null
  const today = new Date(reading.created_at)
  const arrivalDay = arrival && arrival.toDateString() === today.toDateString() ? 'hoy' : 'mañana'
  const start = prediction ? new Date(prediction.precool_start_at).getTime() : 0
  const arrivalAt = arrival?.getTime() ?? 0
  const elapsedCooling = start && arrivalAt > start ? ((today.getTime() - start) / (arrivalAt - start)) * 100 : undefined
  const status = occupied ? 'Ocupada' : preparing && arrival ? `Preparando: llegada estimada ${formatTime(arrival)}` : `Vacía · próxima llegada ${arrival ? `${arrivalDay} ${formatTime(arrival)}` : 'sin estimar'}`
  const acLabel = preparing ? 'Pre-enfriando' : ac.is_on ? 'Encendido' : 'Apagado'
  return (
    <Link to={`/${room.id}`} className="room-card">
      <div className="room-card-top"><span className="room-name">{room.name}</span><ArrowUpRight size={18} aria-hidden="true" /></div>
      <h2 className="room-status">{status}</h2>
      <div className="room-reading"><span><strong>{reading.temperature.toFixed(1)}°</strong><span className="reading-arrow">→</span><strong>{settings.ideal_temp}°</strong></span><span className={`ac-state ${ac.is_on ? 'is-on' : ''}`}><Snowflake size={15} />{acLabel}</span></div>
      {preparing && <TempProgress current={reading.temperature} ideal={settings.ideal_temp} progress={elapsedCooling} />}
    </Link>
  )
}