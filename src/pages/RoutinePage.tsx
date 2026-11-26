import { useNavigate, useParams } from 'react-router-dom'
import { ChevronDown, Sparkles } from 'lucide-react'
import { ErrorState, LoadingState } from '../components/Feedback'
import { AccuracyChart, OccupancyHeatmap } from '../components/OccupancyHeatmap'
import { useAccuracy, useOccupancyPattern, useRooms } from '../hooks'

export function RoutinePage() {
  const { roomId = 'room-bedroom' } = useParams()
  const navigate = useNavigate()
  const rooms = useRooms()
  const pattern = useOccupancyPattern(roomId)
  const accuracy = useAccuracy(roomId)
  if (pattern.loading && !pattern.data) return <LoadingState />
  if (pattern.error) return <ErrorState message={pattern.error} retry={pattern.refresh} />
  const roomName = rooms.data?.find((room) => room.room.id === roomId)?.room.name ?? 'Habitación'
  return <div className="page-stack routine-page"><div className="routine-header"><div><span className="section-kicker">ASÍ TE VAMOS CONOCIENDO</span><h2>Tu rutina, aprendida con el tiempo</h2><p>La IA observa los horarios de entrada para preparar la temperatura justo cuando hace falta.</p></div><label className="room-picker"><span className="sr-only">Seleccionar habitación</span><select value={roomId} onChange={(event) => navigate(`/routine/${event.target.value}`)}>{(rooms.data ?? []).map(({ room }) => <option value={room.id} key={room.id}>{room.name}</option>)}</select><ChevronDown size={14} /></label></div>
    <div className="learning-note"><span><Sparkles size={17} /></span><p>Estos momentos son los más habituales en <strong>{roomName}</strong>. Con más días de uso, la predicción se vuelve más precisa.</p></div>
    {pattern.data && <OccupancyHeatmap pattern={pattern.data} />}
    <AccuracyChart data={accuracy.data ?? []} />
  </div>
}