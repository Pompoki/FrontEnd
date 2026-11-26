import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { AccuracyPoint, OccupancyPattern } from '../types/app'

export function OccupancyHeatmap({ pattern }: { pattern: OccupancyPattern }) {
  return <section className="panel heatmap-panel"><div className="panel-heading"><div><span className="section-kicker">7 DÍAS DE APRENDIZAJE</span><h2>Momentos en que sueles estar</h2></div><div className="heatmap-scale"><span>Menos</span><i /><i /><i /><i /><span>Más</span></div></div>
    <div className="heatmap-scroll"><div className="heatmap-grid"><span className="heatmap-corner" />{pattern.hours.map((hour) => <span className="heatmap-hour" key={hour}>{hour % 3 === 0 ? String(hour).padStart(2, '0') : ''}</span>)}
      {pattern.days.map((day, dayIndex) => <div className="heatmap-row" key={day}><span className="heatmap-day">{day}</span>{pattern.probabilities[dayIndex].map((probability, hour) => <span key={hour} className="heat-cell" title={`${day}, ${String(hour).padStart(2, '0')}:00 · ${Math.round(probability * 100)}%`} style={{ backgroundColor: `rgba(136, 115, 199, ${0.08 + probability * 0.84})` }} />)}</div>)}
    </div></div><p className="routine-summary">{pattern.summary}</p>
  </section>
}

export function AccuracyChart({ data }: { data: AccuracyPoint[] }) {
  return <section className="panel accuracy-panel"><div className="panel-heading"><div><span className="section-kicker">PREDICCIONES</span><h2>Precisión de los últimos 7 días</h2></div><strong className="accuracy-average">87% <small>de acierto</small></strong></div>
    {data.length === 0 ? <p className="empty-note">Cuando haya más predicciones podrás ver aquí qué tan cerca estuvo la IA.</p> : <div className="accuracy-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
      <CartesianGrid stroke="#edf0f2" vertical={false} /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: '#8a9299', fontSize: 11 }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: '#8a9299', fontSize: 11 }} unit="m" />
      <Tooltip contentStyle={{ border: '1px solid #e8ebee', borderRadius: 10, fontSize: 12 }} formatter={(value) => [`${value} min`, 'Diferencia']} />
      <Bar dataKey="error" fill="#9c8bd0" radius={[4, 4, 0, 0]} maxBarSize={28} />
    </BarChart></ResponsiveContainer></div>}<p className="chart-footnote">Minutos de diferencia entre la hora prevista y la real.</p>
  </section>
}