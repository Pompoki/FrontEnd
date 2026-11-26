import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { RoomCard } from '../components/RoomCard'
import { ErrorState, LoadingState } from '../components/Feedback'
import { useRooms } from '../hooks'

export function HomePage() {
  const rooms = useRooms()
  if (rooms.loading && !rooms.data) return <LoadingState />
  if (rooms.error) return <ErrorState message={rooms.error} retry={rooms.refresh} />
  const bundles = rooms.data ?? []
  return <div className="page-stack home-page">
    <div className="weekly-summary"><span className="summary-icon"><Sparkles size={16} /></span><span><strong>Precisión de la IA esta semana: 87%</strong><span className="summary-separator">·</span>{bundles.length} habitaciones</span><Link to="/how-it-works">¿Cómo funciona?</Link></div>
    {bundles.length === 0 ? <div className="empty-room-state"><div className="empty-illustration"><Sparkles size={25} /></div><h2>Tu espacio aparecerá aquí</h2><p>Conecta una habitación en Supabase para empezar a ver su clima.</p></div> : <div className="room-grid">{bundles.map((bundle) => <RoomCard key={bundle.room.id} bundle={bundle} />)}</div>}
    <div className="home-footnote"><span className="status-mini-dot" /> Los sensores actualizan la temperatura y presencia automáticamente</div>
  </div>
}