import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TemperaturePoint } from '../types/app'

export function TemperatureChart({ data }: { data: TemperaturePoint[] }) {
  return <section className="panel chart-panel"><div className="panel-heading"><div><span className="section-kicker">CONFORT</span><h2>Temperatura de hoy</h2></div><div className="chart-legend"><span><i className="legend-line temp-legend" /> Actual</span><span><i className="legend-line ideal-legend" /> Ideal</span></div></div>
    {data.length === 0 ? <p className="empty-note">Aún no hay lecturas de temperatura.</p> : <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 8, right: 6, left: -22, bottom: 0 }}>
      <CartesianGrid stroke="#edf0f2" vertical={false} />
      <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fill: '#8a9299', fontSize: 11 }} minTickGap={30} />
      <YAxis domain={['dataMin - 1', 'dataMax + 1']} tickLine={false} axisLine={false} tick={{ fill: '#8a9299', fontSize: 11 }} unit="°" />
      <Tooltip contentStyle={{ border: '1px solid #e8ebee', borderRadius: 10, fontSize: 12 }} formatter={(value, name) => [`${value}°`, name === 'temperature' ? 'Actual' : 'Ideal']} />
      <Line type="monotone" dataKey="temperature" stroke="#4f9bd9" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
      <Line type="monotone" dataKey="ideal" stroke="#8873c7" strokeWidth={1.5} strokeDasharray="5 5" dot={false} />
    </LineChart></ResponsiveContainer></div>}</section>
}