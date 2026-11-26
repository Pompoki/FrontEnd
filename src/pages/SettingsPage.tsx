import { Check, ChevronDown, Save, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { useRooms, useSettings } from '../hooks'
import { dataService } from '../services'
import type { RoomSettings } from '../types/database'
import { ErrorState, LoadingState } from '../components/Feedback'

export function SettingsPage() {
  const rooms = useRooms()
  const settings = useSettings()
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null)
  const [draftOverride, setDraftOverride] = useState<RoomSettings | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const selectedId = selectedRoomId ?? rooms.data?.[0]?.room.id ?? ''
  const current = settings.data?.find((setting) => setting.room_id === selectedId)
    ?? rooms.data?.find((bundle) => bundle.room.id === selectedId)?.settings
    ?? null
  const draft = draftOverride?.room_id === selectedId ? draftOverride : current

  if (rooms.error) return <ErrorState message={rooms.error} retry={rooms.refresh} />
  if (settings.error) return <ErrorState message={settings.error} retry={settings.refresh} />
  if (rooms.loading || settings.loading) return <LoadingState />
  if (!draft) return <div className="empty-room-state"><h2>No hay habitaciones para configurar</h2><p>Añade una habitación en Supabase.</p></div>

  const roomName = rooms.data?.find((bundle) => bundle.room.id === selectedId)?.room.name ?? 'Habitación'
  const setField = <K extends keyof Omit<RoomSettings, 'room_id'>>(key: K, value: RoomSettings[K]) => {
    setDraftOverride({ ...draft, [key]: value })
    setSaved(false)
    setSaveError(null)
  }
  const selectRoom = (roomId: string) => {
    setSelectedRoomId(roomId)
    setDraftOverride(null)
    setSaved(false)
    setSaveError(null)
  }
  const save = async () => {
    setSaving(true)
    try {
      await dataService.updateSettings(selectedId, {
        ideal_temp: draft.ideal_temp,
        off_after_minutes: draft.off_after_minutes,
        predictive_enabled: draft.predictive_enabled,
        min_confidence: draft.min_confidence,
      })
      setSaved(true)
      setSaveError(null)
    } catch (reason) {
      setSaveError(reason instanceof Error ? reason.message : 'No se pudieron guardar las preferencias.')
    } finally {
      setSaving(false)
    }
  }

  return <div className="page-stack settings-page">
    <div className="settings-intro"><div><span className="section-kicker">TU CONFORT, TUS REGLAS</span><h2>Un ambiente a tu medida</h2><p>La IA se ajusta a estas preferencias para cuidar tu comodidad y ahorrar energía.</p></div><label className="room-picker"><span className="sr-only">Seleccionar habitación</span><select value={selectedId} onChange={(event) => selectRoom(event.target.value)}>{(rooms.data ?? []).map(({ room }) => <option value={room.id} key={room.id}>{room.name}</option>)}</select><ChevronDown size={14} /></label></div>
    <section className="panel settings-panel">
      <div className="settings-room-heading"><span className="settings-room-icon"><SlidersHorizontal size={18} /></span><div><h3>{roomName}</h3><span>Preferencias de climatización</span></div></div>
      <div className="setting-row"><div className="setting-copy"><strong>Temperatura ideal</strong><span>La temperatura que quieres sentir al entrar.</span></div><div className="setting-value"><button aria-label="Bajar temperatura ideal" onClick={() => setField('ideal_temp', Math.max(18, draft.ideal_temp - 1))}>−</button><strong>{draft.ideal_temp}°</strong><button aria-label="Subir temperatura ideal" onClick={() => setField('ideal_temp', Math.min(28, draft.ideal_temp + 1))}>+</button></div></div>
      <div className="setting-row"><div className="setting-copy"><strong>Modo predictivo</strong><span>Prepara el aire antes de tu llegada.</span></div><button className={`toggle ${draft.predictive_enabled ? 'toggle-on' : ''}`} role="switch" aria-checked={draft.predictive_enabled} onClick={() => setField('predictive_enabled', !draft.predictive_enabled)}><span /></button></div>
      <div className="setting-row setting-slider-row"><div className="setting-copy"><strong>Confianza mínima para anticiparse</strong><span>La IA solo pre-enfría cuando está suficientemente segura.</span></div><div className="slider-setting"><div><span>Más anticipación</span><strong>{Math.round(draft.min_confidence * 100)}%</strong><span>Más ahorro</span></div><input type="range" min="50" max="95" step="5" value={Math.round(draft.min_confidence * 100)} onChange={(event) => setField('min_confidence', Number(event.target.value) / 100)} aria-label="Confianza mínima de predicción" /><p>Una confianza mínima más baja hace que la IA se anticipe con más facilidad; una más alta evita enfriar si no está segura.</p></div></div>
      <div className="setting-row"><div className="setting-copy"><strong>Apagar cuando la habitación esté vacía</strong><span>Tiempo de espera después de que sales.</span></div><div className="minutes-setting"><input type="number" min="1" max="60" value={draft.off_after_minutes} onChange={(event) => setField('off_after_minutes', Number(event.target.value))} aria-label="Minutos antes de apagar" /><span>minutos</span></div></div>
      {saveError && <p className="control-error" role="alert">{saveError}</p>}
      <div className="settings-footer"><span className={saved ? 'saved-message' : 'save-hint'}>{saved ? <><Check size={15} /> Preferencias guardadas</> : 'Los cambios se aplican a esta habitación.'}</span><button className="save-button" onClick={() => void save()} disabled={saving}><Save size={16} />{saving ? 'Guardando…' : 'Guardar cambios'}</button></div>
    </section>
    <div className="settings-tip"><span>i</span><p>La temperatura del aire puede tardar unos minutos en cambiar. El sistema ajusta el encendido según las condiciones actuales del cuarto.</p></div>
  </div>
}