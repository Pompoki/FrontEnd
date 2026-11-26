import { ArrowDownRight, ArrowUpRight, Clock3, DoorOpen, Sparkles, Snowflake, UserRound } from 'lucide-react'
import type { ActivityEvent } from '../types/database'

const icons = {
  person_entered: UserRound,
  room_empty: DoorOpen,
  precool_started: Snowflake,
  ac_on: Snowflake,
  ac_off: ArrowDownRight,
  prediction_hit: Sparkles,
  prediction_miss: ArrowUpRight,
}

export function ActivityItem({ item }: { item: ActivityEvent }) {
  const Icon = icons[item.event]
  const time = new Date(item.created_at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false })
  return <div className="activity-item"><span className={`activity-icon activity-${item.event}`}><Icon size={15} /></span><span className="activity-description">{item.description}</span><span className="activity-time"><Clock3 size={12} />{time}</span></div>
}