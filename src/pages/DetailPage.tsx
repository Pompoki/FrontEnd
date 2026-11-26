import { ArrowLeft, ChevronDown, Thermometer } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ActivityItem } from '../components/ActivityItem'
import { AcControl } from '../components/AcControl'
import { DayTimeline } from '../components/DayTimeline'
import { ErrorState, LoadingState } from '../components/Feedback'
import { FlowDiagram } from '../components/FlowDiagram'
import { PredictionCard } from '../components/PredictionCard'
import { TemperatureChart } from '../components/TemperatureChart'
import { useActivity, usePrediction, useReadings, useRoom, useRooms } from '../hooks'
import { formatTime } from '../components/format'

export function DetailPage() {
  const { roomId = '' } = useParams()
  const navigate = useNavigate()
  const room = useRoom(roomId)
  const rooms = useRooms()
  const prediction = usePrediction(roomId)
  const readings = useReadings(roomId)
  const activity = useActivity(roomId)
  if (room.loading && !room.data) return <LoadingState />
  if (room.error) return <ErrorState message={room.error} retry={room.refresh} />
  if (!room.data) return <div className="empty-room-state"><h2>No encontramos esta habitación</h2><Link to="/">Volver al inicio</Link></div>
  const bundle = { ...room.data, prediction: prediction.data ?? room.data.prediction }
  const label = bundle.occupied ? 'La habitación está ocupada' : bundle.ac.reason === 'precooling' ? 'El aire se anticipa a tu llegada' : 'La habitación está en reposo'
  return <div className="page-stack detail-page">
    <div className="detail-title-row"><Link to="/" className="back-link"><ArrowLeft size={16} /> Todas las habitaciones</Link><label className="room-picker"><span className="sr-only">Seleccionar habitación</span><select value={roomId} onChange={(event) => navigate(`/${event.target.value}`)}>{(rooms.data ?? [bundle]).map((item) => <option value={item.room.id} key={item.room.id}>{item.room.name}</option>)}</select><ChevronDown size={14} /></label></div>
    <div className="detail-intro"><div><span className="section-kicker">{bundle.room.name.toUpperCase()}</span><h2>{label}</h2></div><div className="current-temp"><Thermometer size={19} /><strong>{bundle.reading.temperature.toFixed(1)}°</strong><span>actual · ideal {bundle.settings.ideal_temp}°</span></div></div>
    <PredictionCard bundle={bundle} />
    <DayTimeline bundle={bundle} />
    <div className="detail-grid"><TemperatureChart data={readings.data ?? []} /><AcControl bundle={bundle} /></div>
    <FlowDiagram bundle={bundle} />
    <section className="panel activity-panel"><div className="panel-heading"><div><span className="section-kicker">LO QUE HA PASADO</span><h2>Actividad reciente</h2></div><span className="activity-live">Ahora {formatTime(new Date(bundle.reading.created_at))}</span></div>
      {activity.loading && !activity.data ? <div className="activity-skeleton"><span /><span /><span /></div> : activity.data?.length ? <div className="activity-list">{activity.data.slice(0, 5).map((item) => <ActivityItem key={item.id} item={item} />)}</div> : <p className="empty-note">Todavía no hay eventos registrados.</p>}
    </section>
  </div>
}