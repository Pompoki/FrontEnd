import type { AcState, ActivityEvent, OccupancySession, Prediction, Room, RoomSettings, SensorReading } from './database'

export interface RoomBundle {
  room: Room
  reading: SensorReading
  ac: AcState
  prediction: Prediction | null
  settings: RoomSettings
  occupied: boolean
}

export interface TemperaturePoint {
  time: string
  temperature: number
  ideal: number
}

export interface OccupancyPattern {
  days: string[]
  hours: number[]
  probabilities: number[][]
  summary: string
}

export interface AccuracyPoint {
  day: string
  error: number
  accurate: boolean
}

export interface RoomHistory {
  sessions: OccupancySession[]
  accuracy: AccuracyPoint[]
}

export type ActivityItem = ActivityEvent

export type AcCommandInput = {
  command: 'on' | 'off' | 'set_temp'
  value?: number
}