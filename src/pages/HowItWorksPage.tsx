import { ArrowRight, DoorOpen, Thermometer, Timer, Waves } from 'lucide-react'

const steps = [
  { number: '01', title: 'El sensor nota que llegaste', detail: 'Un pequeño sensor detecta movimiento y registra la temperatura del cuarto.', icon: Waves, color: 'step-amber' },
  { number: '02', title: 'La IA aprende tus horarios', detail: 'Con los días reconoce patrones: a qué hora sueles volver y qué días estás en casa.', icon: Timer, color: 'step-violet' },
  { number: '03', title: 'Se anticipa a tu llegada', detail: 'Calcula cuánto tarda en enfriar y enciende el aire solo cuando tiene sentido.', icon: Thermometer, color: 'step-blue' },
  { number: '04', title: 'Entras y ya está cómodo', detail: 'Si no espera a nadie y el cuarto está vacío, apaga el aire para ahorrar energía.', icon: DoorOpen, color: 'step-green' },
]

export function HowItWorksPage() {
  return <div className="page-stack how-page"><div className="how-intro"><span className="section-kicker">SIN COMPLICACIONES</span><h2>Tu casa aprende<br />a recibirte.</h2><p>Un sistema sencillo que combina sensores y aprendizaje para que el confort llegue antes que tú.</p></div>
    <div className="how-steps">{steps.map(({ number, title, detail, icon: Icon, color }, index) => <article className="how-step" key={number}><div className="how-step-visual"><span className={`how-icon ${color}`}><Icon size={22} /></span>{index < steps.length - 1 && <span className="step-connector"><ArrowRight size={16} /></span>}</div><div className="how-step-copy"><span className="step-number">PASO {number}</span><h3>{title}</h3><p>{detail}</p></div></article>)}</div>
    <div className="how-bottom"><span>Pequeñas decisiones, un hogar más cómodo.</span><span className="how-bottom-mark">clima<span>.</span></span></div>
  </div>
}