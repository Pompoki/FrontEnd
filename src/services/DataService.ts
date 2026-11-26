import type { AcCommandInput, AccuracyPoint, OccupancyPattern, RoomBundle, TemperaturePoint } from '../types/app'
import type { ActivityEvent, RoomSettings } from '../types/database'

export interface DataService {
  getRooms(): Promise<RoomBundle[]>
  getRoom(roomId: string): Promise<RoomBundle | null>
  getPrediction(roomId: string): Promise<RoomBundle['prediction']>
  getReadings(roomId: string): Promise<TemperaturePoint[]>
  getOccupancyPattern(roomId: string): Promise<OccupancyPattern>
  getAccuracy(roomId: string): Promise<AccuracyPoint[]>
  getSettings(): Promise<RoomSettings[]>
  getActivity(roomId: string): Promise<ActivityEvent[]>
  updateSettings(roomId: string, changes: Partial<Omit<RoomSettings, 'room_id'>>): Promise<void>
  sendCommand(roomId: string, command: AcCommandInput): Promise<void>
  setMode(roomId: string, mode: 'predictive' | 'manual'): Promise<void>
  subscribeRoom(roomId: string, callback: () => void): () => void
  subscribeAll(callback: () => void): () => void
  accelerateDemo(): void
}