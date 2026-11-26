export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      rooms: Table<{ id: string; name: string; created_at: string }, { id?: string; name: string; created_at?: string }>
      sensor_readings: Table<{ id: string; room_id: string; temperature: number; humidity: number; motion_detected: boolean; created_at: string }, { id?: string; room_id: string; temperature: number; humidity: number; motion_detected: boolean; created_at?: string }>
      occupancy_sessions: Table<{ id: string; room_id: string; entered_at: string; left_at: string | null }, { id?: string; room_id: string; entered_at: string; left_at?: string | null }>
      predictions: Table<{ id: string; room_id: string; predicted_arrival: string; confidence: number; precool_start_at: string; estimated_cooling_minutes: number; model_version: string; created_at: string }, { id?: string; room_id: string; predicted_arrival: string; confidence: number; precool_start_at: string; estimated_cooling_minutes: number; model_version: string; created_at?: string }>
      ac_state: Table<{ room_id: string; is_on: boolean; target_temp: number; mode: 'predictive' | 'manual'; reason: 'precooling' | 'occupied' | 'idle' | 'manual'; updated_at: string }, { room_id: string; is_on: boolean; target_temp: number; mode: 'predictive' | 'manual'; reason: 'precooling' | 'occupied' | 'idle' | 'manual'; updated_at?: string }>
      room_settings: Table<{ room_id: string; ideal_temp: number; off_after_minutes: number; predictive_enabled: boolean; min_confidence: number }, { room_id: string; ideal_temp?: number; off_after_minutes?: number; predictive_enabled?: boolean; min_confidence?: number }>
      ac_commands: Table<{ id: string; room_id: string; command: 'on' | 'off' | 'set_temp'; value: number | null; source: 'ai' | 'user'; status: 'pending' | 'done'; created_at: string }, { id?: string; room_id: string; command: 'on' | 'off' | 'set_temp'; value?: number | null; source: 'ai' | 'user'; status?: 'pending' | 'done'; created_at?: string }>
      activity_log: Table<{ id: string; room_id: string; event: 'person_entered' | 'room_empty' | 'precool_started' | 'ac_on' | 'ac_off' | 'prediction_hit' | 'prediction_miss'; description: string; created_at: string }, { id?: string; room_id: string; event: 'person_entered' | 'room_empty' | 'precool_started' | 'ac_on' | 'ac_off' | 'prediction_hit' | 'prediction_miss'; description: string; created_at?: string }>
    }
    Views: {
      prediction_accuracy: { Row: { room_id: string; date: string; predicted: string; actual: string | null; error_minutes: number | null }; Relationships: [] }
    }
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

type Table<Row, Insert> = { Row: Row; Insert: Insert; Update: Partial<Insert>; Relationships: [] }

export type Room = Database['public']['Tables']['rooms']['Row']
export type SensorReading = Database['public']['Tables']['sensor_readings']['Row']
export type OccupancySession = Database['public']['Tables']['occupancy_sessions']['Row']
export type Prediction = Database['public']['Tables']['predictions']['Row']
export type AcState = Database['public']['Tables']['ac_state']['Row']
export type RoomSettings = Database['public']['Tables']['room_settings']['Row']
export type AcCommand = Database['public']['Tables']['ac_commands']['Row']
export type ActivityEvent = Database['public']['Tables']['activity_log']['Row']