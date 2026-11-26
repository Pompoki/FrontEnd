import { Check, CircleDot, DoorOpen, Snowflake, Sparkles, Waves } from 'lucide-react'
import type { RoomBundle } from '../types/app'

const steps = [
  { title: 'Sensor registra', icon: Waves },
  { title: 'IA aprende', icon: Sparkles },
  { title: 'Predice llegada', icon: CircleDot },
  { title: 'Pre-enfría', icon: Snowflake },
  { title: 'Llegas a gusto', icon: DoorOpen },
]

export function FlowDiagram({ bundle }: { bundle: RoomBundle }) {
  const active = bundle.occupied ? 4 : bundle.ac.reason === 'precooling' ? 3 : 2
  return <section className="panel flow-panel"><div className="panel-heading"><div><span className="section-kicker">EN SEGUNDO PLANO</span><h2>Qué está haciendo el sistema</h2></div><span className="live-pulse" /></div>
    <div className="flow-steps">{steps.map(({ title, icon: Icon }, index) => <div key={title} className={`flow-step ${index < active ? 'step-done' : ''} ${index === active ? 'step-active' : ''}`}><span className="flow-icon">{index < active ? <Check size={16} /> : <Icon size={16} />}</span><span>{title}</span></div>)}</div>
  </section>
}