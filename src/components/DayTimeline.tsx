import type { RoomBundle } from '../types/app'
import { formatTime } from './format'

const position = (date: Date) => ((date.getHours() * 60 + date.getMinutes()) / 1440) * 100

export function DayTimeline({ bundle }: { bundle: RoomBundle }) {
  const prediction = bundle.prediction
  const arrival = prediction ? new Date(prediction.predicted_arrival) : new Date()
  const now = new Date(bundle.reading.created_at)
  const arrivalPosition = position(arrival)
  const startPosition = prediction ? position(new Date(prediction.precool_start_at)) : arrivalPosition - 2
  const nowPosition = position(now)
  const occupiedUntil = new Date(arrival.getTime() + 30 * 60_000)
  const hasArrivalPassed = arrival < now
  const secondArrival = new Date(arrival)
  const secondSlot = bundle.room.id === 'room-living' ? [20, 10] : bundle.room.id === 'room-office' ? [15, 5] : [19, 20]
  secondArrival.setHours(secondSlot[0], secondSlot[1], 0, 0)
  const secondStart = new Date(secondArrival.getTime() - 20 * 60_000)
  const showSecondArrival = Boolean(prediction) && secondArrival > arrival && secondArrival > now
  return (
    <section className="panel timeline-panel">
      <div className="panel-heading"><div><span className="section-kicker">HOY</span><h2>Así se prepara el sistema</h2></div><span className="timeline-date">{now.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}</span></div>
      <div className="timeline-legend"><span><i className="legend-square occupied-legend" /> Presencia</span><span><i className="legend-square precool-legend" /> Pre-enfriamiento</span><span><i className="legend-diamond" /> Llegada prevista</span></div>
      <div className="timeline-scroll"><div className="timeline-plot">
        <div className="timeline-track ac-track"><span className="track-label">Aire</span>
          {prediction && <span className="time-block precool-block" style={{ left: `${startPosition}%`, width: `${Math.max(1.3, arrivalPosition - startPosition)}%` }} title={`Pre-enfriamiento desde ${formatTime(new Date(prediction.precool_start_at))}`} />}
          {showSecondArrival && <span className="time-block precool-block later-block" style={{ left: `${position(secondStart)}%`, width: '1.4%' }} title="Pre-enfriamiento previsto" />}
          {bundle.ac.reason === 'occupied' && <span className="time-block occupied-block" style={{ left: `${arrivalPosition}%`, width: `${Math.max(1, position(occupiedUntil) - arrivalPosition)}%` }} />}
        </div>
        <div className="timeline-track arrival-track"><span className="track-label">Llegada</span>
          {prediction && <span className="arrival-marker" style={{ left: `${arrivalPosition}%` }} title={`Llegada prevista ${formatTime(arrival)}`}><i /></span>}
          {showSecondArrival && <span className="arrival-marker later-marker" style={{ left: `${position(secondArrival)}%` }} title="Siguiente llegada prevista"><i /></span>}
          {hasArrivalPassed && <span className="time-block occupied-block" style={{ left: `${arrivalPosition}%`, width: `${Math.max(1, position(occupiedUntil) - arrivalPosition)}%` }} />}
        </div>
        <span className="now-marker" style={{ left: `${nowPosition}%` }}><b>AHORA {formatTime(now)}</b></span>
        <div className="timeline-hours">{['00', '06', '12', '18', '24'].map((hour, index) => <span key={hour} style={{ left: `${index * 25}%` }}>{hour}:00</span>)}</div>
      </div></div>
      <p className="timeline-caption">El aire empieza a enfriar antes de la hora prevista para que la habitación esté cómoda al llegar.</p>
    </section>
  )
}