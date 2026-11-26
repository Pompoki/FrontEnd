import type { DataService } from './DataService'
import type { AccuracyPoint, OccupancyPattern, RoomBundle, TemperaturePoint } from '../types/app'
import type { AcCommandInput } from '../types/app'
import type { ActivityEvent, RoomSettings } from '../types/database'

const names = ['Recámara principal', 'Sala', 'Oficina']
const roomIds = ['room-bedroom', 'room-living', 'room-office']
const roomNames = new Map(roomIds.map((id, index) => [id, names[index]]))
const listeners = new Set<() => void>()
const settings = new Map<string, RoomSettings>()
const manualStates = new Map<string, { mode: 'predictive' | 'manual'; on: boolean; target: number }>()
const startedAt = new Date()
startedAt.setHours(13, 55, 0, 0)
let simulatedNow = startedAt

const iso = (date: Date) => date.toISOString()
const todayAt = (hours: number, minutes: number, dayOffset = 0) => {
  const date = new Date(simulatedNow)
  date.setDate(date.getDate() + dayOffset)
  date.setHours(hours, minutes, 0, 0)
  return date
}
const minsUntil = (date: Date) => Math.round((date.getTime() - simulatedNow.getTime()) / 60_000)
const idFor = (prefix: string, index: number) => `${prefix}-${index}`

for (const [index, roomId] of roomIds.entries()) {
  settings.set(roomId, { room_id: roomId, ideal_temp: index === 1 ? 24 : 23, off_after_minutes: 10, predictive_enabled: true, min_confidence: 0.7 })
  manualStates.set(roomId, { mode: 'predictive', on: false, target: index === 1 ? 24 : 23 })
}

function makeBundle(roomId: string): RoomBundle {
  const roomIndex = roomIds.indexOf(roomId)
  const roomSettings = settings.get(roomId) ?? settings.get(roomIds[0])!
  const routine = roomIndex === 0 ? [[14, 15], [19, 20]] : roomIndex === 1 ? [[13, 40], [20, 10]] : [[9, 15], [15, 5]]
  const nextArrival = routine.map(([hour, minute]) => {
    const candidate = todayAt(hour, minute)
    return candidate > simulatedNow ? candidate : null
  }).find((candidate) => candidate !== null) ?? todayAt(8, 15, 1)
  const precoolAt = new Date(nextArrival.getTime() - 20 * 60_000)
  const minutesUntilArrival = minsUntil(nextArrival)
  const confidence = roomIndex === 0 ? 0.87 : roomIndex === 1 ? 0.81 : 0.93
  const isOccupied = routine.some(([hour, minute]) => {
    const arrival = todayAt(hour, minute)
    return simulatedNow >= arrival && simulatedNow < new Date(arrival.getTime() + 22 * 60_000)
  })
  const precooling = roomSettings.predictive_enabled && confidence >= roomSettings.min_confidence && minutesUntilArrival > 0 && minutesUntilArrival <= 20
  const tempStart = roomIndex === 0 ? 26.4 : roomIndex === 1 ? 27.1 : 25.8
  const coolingProgress = precooling ? Math.min(1, (20 - minutesUntilArrival) / 20) : isOccupied ? 1 : 0
  const temperature = Number((tempStart - coolingProgress * (tempStart - roomSettings.ideal_temp)).toFixed(1))
  const manual = manualStates.get(roomId)!
  const acOn = manual.mode === 'manual' ? manual.on : isOccupied || precooling
  const reason = manual.mode === 'manual' ? 'manual' : isOccupied ? 'occupied' : precooling ? 'precooling' : 'idle'
  const currentReading = {
    id: `reading-${roomId}`,
    room_id: roomId,
    temperature,
    humidity: roomIndex === 0 ? 48 : roomIndex === 1 ? 52 : 45,
    motion_detected: isOccupied,
    created_at: iso(simulatedNow),
  } as const
  return {
    room: { id: roomId, name: roomNames.get(roomId)!, created_at: iso(new Date()) },
    reading: currentReading,
    ac: { room_id: roomId, is_on: acOn, target_temp: manual.target, mode: manual.mode, reason, updated_at: iso(simulatedNow) },
    prediction: {
      id: `prediction-${roomId}`,
      room_id: roomId,
      predicted_arrival: iso(nextArrival),
      confidence,
      precool_start_at: iso(precoolAt),
      estimated_cooling_minutes: 20,
      model_version: 'rutina-demo-v1',
      created_at: iso(new Date(simulatedNow.getTime() - 60 * 60_000)),
    },
    settings: roomSettings,
    occupied: isOccupied,
  }
}

function makeHistory(roomId: string) {
  const routine = roomId === roomIds[0] ? [[14, 12], [19, 18]] : roomId === roomIds[1] ? [[13, 32], [20, 2]] : [[9, 8], [15, 2]]
  const sessions = Array.from({ length: 14 }, (_, index) => {
    const daysAgo = Math.floor(index / 2) + 1
    const [hour, minute] = routine[index % 2]
    const entered = new Date(simulatedNow)
    entered.setDate(entered.getDate() - daysAgo)
    entered.setHours(hour, minute, 0, 0)
    const left = new Date(entered.getTime() + 30 * 60_000)
    return { id: idFor(`session-${roomId}`, index), room_id: roomId, entered_at: iso(entered), left_at: iso(left) }
  })
  return sessions
}

function makeActivity(roomId: string): ActivityEvent[] {
  const bundle = makeBundle(roomId)
  const event = (id: string, label: ActivityEvent['event'], description: string, minutesAgo: number): ActivityEvent => ({
    id, room_id: roomId, event: label, description, created_at: iso(new Date(simulatedNow.getTime() - minutesAgo * 60_000)),
  })
  if (bundle.ac.reason === 'precooling') return [
    event('evt-1', 'precool_started', `Empezó a enfriar ${bundle.settings.ideal_temp}° para tu llegada`, 0),
    event('evt-2', 'prediction_hit', 'La IA predijo tu llegada con 4 min de diferencia', 42),
    event('evt-3', 'room_empty', 'La habitación quedó vacía', 74),
    event('evt-4', 'ac_off', 'El aire se apagó para ahorrar energía', 84),
    event('evt-5', 'prediction_miss', 'Llegaste 6 min después de lo previsto', 1_447),
  ]
  return [
    event('evt-1', bundle.occupied ? 'person_entered' : 'ac_off', bundle.occupied ? 'Se detectó tu presencia en la habitación' : 'El aire está apagado mientras no hay nadie', 2),
    event('evt-2', 'prediction_hit', 'La IA predijo tu llegada con 4 min de diferencia', 42),
    event('evt-3', 'room_empty', 'La habitación quedó vacía', 74),
    event('evt-4', 'ac_off', 'El aire se apagó para ahorrar energía', 84),
    event('evt-5', 'precool_started', 'El pre-enfriamiento terminó antes de tu llegada', 1_447),
  ]
}

function makeReadings(roomId: string): TemperaturePoint[] {
  const bundle = makeBundle(roomId)
  return Array.from({ length: 13 }, (_, index) => {
    const minutesAgo = (12 - index) * 30
    const time = new Date(simulatedNow.getTime() - minutesAgo * 60_000)
    const temperature = Number((bundle.reading.temperature + (12 - index) * 0.22).toFixed(1))
    return { time: time.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false }), temperature, ideal: bundle.settings.ideal_temp }
  })
}

function makePattern(roomId: string): OccupancyPattern {
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
  const hours = Array.from({ length: 24 }, (_, hour) => hour)
  const probabilities = days.map((_, day) => hours.map((hour) => 0.035 + ((hour + day) % 4) * 0.02))
  const summaries = [
    'Normalmente llegas entre semana a las 14:12 y a las 19:18',
    'La sala suele ocuparse alrededor de las 13:32 y las 20:02',
    'Normalmente llegas a la oficina a las 09:08 y a las 15:02',
  ]
  for (const session of makeHistory(roomId)) {
    const entered = new Date(session.entered_at)
    const day = (entered.getDay() + 6) % 7
    const hour = entered.getHours()
    probabilities[day][hour] = 0.88
    if (hour > 0) probabilities[day][hour - 1] = Math.max(probabilities[day][hour - 1], 0.42)
    if (hour < 23) probabilities[day][hour + 1] = Math.max(probabilities[day][hour + 1], 0.55)
  }
  return { days, hours, probabilities, summary: summaries[roomIds.indexOf(roomId)] ?? summaries[0] }
}

function makeAccuracy(): AccuracyPoint[] {
  return ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((day, index) => ({ day, error: [4, 7, 3, 11, 5, 8, 4][index], accurate: true }))
}

const service: DataService = {
  async getRooms() { return roomIds.map(makeBundle) },
  async getRoom(roomId) { return roomIds.includes(roomId) ? makeBundle(roomId) : null },
  async getPrediction(roomId) { return makeBundle(roomId).prediction },
  async getReadings(roomId) { return makeReadings(roomId) },
  async getOccupancyPattern(roomId) { return makePattern(roomId) },
  async getAccuracy() { return makeAccuracy() },
  async getSettings() { return [...settings.values()] },
  async getActivity(roomId) { return makeActivity(roomId) },
  async updateSettings(roomId, changes) {
    const current = settings.get(roomId)
    if (current) {
      settings.set(roomId, { ...current, ...changes })
      const state = manualStates.get(roomId)
      if (state && changes.predictive_enabled !== undefined) manualStates.set(roomId, { ...state, mode: changes.predictive_enabled ? 'predictive' : 'manual' })
      if (state && changes.ideal_temp !== undefined) manualStates.set(roomId, { ...state, target: changes.ideal_temp })
    }
    notify()
  },
  async sendCommand(roomId, command: AcCommandInput) {
    const current = manualStates.get(roomId)
    if (!current) return
    if (command.command === 'on') manualStates.set(roomId, { ...current, on: true, mode: 'manual' })
    if (command.command === 'off') manualStates.set(roomId, { ...current, on: false, mode: 'manual' })
    if (command.command === 'set_temp' && command.value !== undefined) manualStates.set(roomId, { ...current, target: command.value })
    notify()
  },
  async setMode(roomId, mode) {
    const current = manualStates.get(roomId)
    if (current) manualStates.set(roomId, { ...current, mode })
    const currentSettings = settings.get(roomId)
    if (currentSettings) settings.set(roomId, { ...currentSettings, predictive_enabled: mode === 'predictive' })
    notify()
  },
  subscribeRoom(_roomId, callback) { listeners.add(callback); return () => listeners.delete(callback) },
  subscribeAll(callback) { listeners.add(callback); return () => listeners.delete(callback) },
  accelerateDemo() { simulatedNow = new Date(simulatedNow.getTime() + 60 * 60_000); notify() },
}

function notify() { for (const listener of listeners) listener() }

if (typeof window !== 'undefined') {
  window.setInterval(() => {
    simulatedNow = new Date(simulatedNow.getTime() + 60_000)
    notify()
  }, 5_000)
}

export const mockService = service