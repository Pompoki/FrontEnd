import { Minus, Plus, Power, Snowflake } from 'lucide-react'
import { useState } from 'react'
import type { RoomBundle } from '../types/app'
import { dataService } from '../services'

export function AcControl({ bundle }: { bundle: RoomBundle }) {
  const { room, ac, settings } = bundle
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const setCommand = async (command: 'on' | 'off' | 'set_temp', value?: number) => {
    setSaving(true)
    setError(null)
    try { await dataService.sendCommand(room.id, { command, value }) }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'No se pudo enviar la orden.') }
    finally { setSaving(false) }
  }
  const setMode = async (mode: 'predictive' | 'manual') => {
    setSaving(true)
    setError(null)
    try { await dataService.setMode(room.id, mode) }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'No se pudo cambiar el modo.') }
    finally { setSaving(false) }
  }
  const target = ac.target_temp || settings.ideal_temp
  return <section className="panel control-panel"><div className="panel-heading"><div><span className="section-kicker">A TU MANERA</span><h2>Control del aire</h2></div><Snowflake size={19} className={ac.is_on ? 'cold-icon' : 'inactive-icon'} /></div>
    <div className="mode-switch" role="group" aria-label="Modo de climatización"><button className={ac.mode === 'predictive' ? 'selected' : ''} onClick={() => void setMode('predictive')} disabled={saving}>Predictivo</button><button className={ac.mode === 'manual' ? 'selected' : ''} onClick={() => void setMode('manual')} disabled={saving}>Manual</button></div>
    <div className="control-actions"><button className={`power-button ${ac.is_on ? 'power-on' : ''}`} onClick={() => void setCommand(ac.is_on ? 'off' : 'on')} disabled={saving} aria-label={ac.is_on ? 'Apagar aire' : 'Encender aire'}><Power size={18} /><span>{ac.is_on ? 'Apagar' : 'Encender'}</span></button>
      <div className="setpoint"><button onClick={() => void setCommand('set_temp', Math.max(16, target - 1))} disabled={saving} aria-label="Bajar temperatura"><Minus size={16} /></button><strong>{target}°</strong><button onClick={() => void setCommand('set_temp', Math.min(30, target + 1))} disabled={saving} aria-label="Subir temperatura"><Plus size={16} /></button></div>
    </div><p className="control-caption">{ac.mode === 'predictive' ? 'La IA decide cuándo encender el aire.' : 'Control manual activo; puedes cambiarlo cuando quieras.'}</p>
    {error && <p className="control-error" role="alert">{error}</p>}
  </section>
}