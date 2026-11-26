import type { RealtimeChannel } from '@supabase/supabase-js'
import type { DataService } from './DataService'
import type { AcCommandInput, AccuracyPoint, OccupancyPattern, RoomBundle, TemperaturePoint } from '../types/app'
import type { ActivityEvent } from '../types/database'
import { supabase } from '../lib/supabase'

function client() {
  if (!supabase) throw new Error('Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY para conectar Supabase.')
  return supabase
}

async function loadBundle(roomId: string): Promise<RoomBundle | null> {
  const db = client()
  const [roomResult, readingResult, acResult, predictionResult, settingsResult, sessionResult] = await Promise.all([
    db.from('rooms').select('*').eq('id', roomId).maybeSingle(),
    db.from('sensor_readings').select('*').eq('room_id', roomId).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    db.from('ac_state').select('*').eq('room_id', roomId).maybeSingle(),
    db.from('predictions').select('*').eq('room_id', roomId).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    db.from('room_settings').select('*').eq('room_id', roomId).maybeSingle(),
    db.from('occupancy_sessions').select('left_at').eq('room_id', roomId).is('left_at', null).limit(1).maybeSingle(),
  ])
  const results = [roomResult, readingResult, acResult, predictionResult, settingsResult, sessionResult]
  const failed = results.find((result) => result.error)
  if (failed?.error) throw failed.error
  if (!roomResult.data || !readingResult.data || !acResult.data || !settingsResult.data) return null
  return {
    room: roomResult.data,
    reading: readingResult.data,
    ac: { ...acResult.data, mode: settingsResult.data.predictive_enabled ? 'predictive' : 'manual' },
    prediction: predictionResult.data,
    settings: settingsResult.data,
    occupied: Boolean(sessionResult.data) || readingResult.data.motion_detected,
  }
}

function subscribe(roomId: string | null, callback: () => void) {
  const db = client()
  let channel: RealtimeChannel = db.channel(roomId ? `room-${roomId}` : 'dashboard-updates')
  const tables = ['rooms', 'sensor_readings', 'occupancy_sessions', 'predictions', 'ac_state', 'room_settings', 'activity_log'] as const
  for (const table of tables) {
    channel = channel.on('postgres_changes', {
      event: '*', schema: 'public', table, ...(roomId && table !== 'rooms' ? { filter: `room_id=eq.${roomId}` } : {}),
    }, callback)
  }
  channel.subscribe()
  return () => { void db.removeChannel(channel) }
}

export const supabaseService: DataService = {
  async getRooms() {
    const { data, error } = await client().from('rooms').select('*').order('name')
    if (error) throw error
    const bundles = await Promise.all((data ?? []).map((room) => loadBundle(room.id)))
    return bundles.filter((bundle): bundle is RoomBundle => bundle !== null)
  },
  getRoom: loadBundle,
  async getPrediction(roomId) {
    const { data, error } = await client().from('predictions').select('*').eq('room_id', roomId).order('created_at', { ascending: false }).limit(1).maybeSingle()
    if (error) throw error
    return data
  },
  async getReadings(roomId) {
    const { data, error } = await client().from('sensor_readings').select('temperature, created_at').eq('room_id', roomId).order('created_at', { ascending: true }).limit(36)
    if (error) throw error
    const bundle = await loadBundle(roomId)
    return (data ?? []).map((reading) => ({
      time: new Date(reading.created_at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false }),
      temperature: reading.temperature,
      ideal: bundle?.settings.ideal_temp ?? 23,
    })) satisfies TemperaturePoint[]
  },
  async getOccupancyPattern(roomId) {
    const { data, error } = await client().from('occupancy_sessions').select('entered_at').eq('room_id', roomId).gte('entered_at', new Date(Date.now() - 7 * 86400_000).toISOString())
    if (error) throw error
    const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
    const hours = Array.from({ length: 24 }, (_, hour) => hour)
    const probabilities = days.map(() => hours.map(() => 0.02))
    for (const session of data ?? []) {
      const entered = new Date(session.entered_at)
      const dayIndex = (entered.getDay() + 6) % 7
      probabilities[dayIndex][entered.getHours()] = Math.min(0.98, probabilities[dayIndex][entered.getHours()] + 0.22)
    }
    return { days, hours, probabilities, summary: 'La rutina se va afinando con cada entrada registrada.' } satisfies OccupancyPattern
  },
  async getAccuracy(roomId) {
    const { data, error } = await client().from('prediction_accuracy').select('date, error_minutes').eq('room_id', roomId).order('date', { ascending: true }).limit(7)
    if (error) throw error
    return (data ?? []).map((point) => ({ day: new Date(point.date).toLocaleDateString('es-MX', { weekday: 'short' }), error: Math.abs(point.error_minutes ?? 0), accurate: point.error_minutes !== null })) satisfies AccuracyPoint[]
  },
  async getSettings() {
    const { data, error } = await client().from('room_settings').select('*')
    if (error) throw error
    return data ?? []
  },
  async getActivity(roomId) {
    const { data, error } = await client().from('activity_log').select('*').eq('room_id', roomId).order('created_at', { ascending: false }).limit(5)
    if (error) throw error
    return (data ?? []) as ActivityEvent[]
  },
  async updateSettings(roomId, changes) {
    const { error } = await client().from('room_settings').upsert({ room_id: roomId, ...changes })
    if (error) throw error
  },
  async sendCommand(roomId, command: AcCommandInput) {
    const { error } = await client().from('ac_commands').insert({ room_id: roomId, command: command.command, value: command.value ?? null, source: 'user', status: 'pending' })
    if (error) throw error
  },
  async setMode(roomId, mode) {
    const { error } = await client().from('room_settings').update({ predictive_enabled: mode === 'predictive' }).eq('room_id', roomId)
    if (error) throw error
  },
  subscribeRoom: (roomId, callback) => subscribe(roomId, callback),
  subscribeAll: (callback) => subscribe(null, callback),
  accelerateDemo() {},
}