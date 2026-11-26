import { useCallback } from 'react'
import type { ActivityEvent, RoomSettings } from '../types/database'
import type { AccuracyPoint, OccupancyPattern, RoomBundle, TemperaturePoint } from '../types/app'
import { dataService, useData } from './useData'

export function useRooms() {
  const loader = useCallback(() => dataService.getRooms(), [])
  const subscribe = useCallback((callback: () => void) => dataService.subscribeAll(callback), [])
  return useData<RoomBundle[]>('rooms', loader, subscribe)
}

export function useRoom(id: string) {
  const loader = useCallback(() => dataService.getRoom(id), [id])
  const subscribe = useCallback((callback: () => void) => dataService.subscribeRoom(id, callback), [id])
  return useData<RoomBundle | null>(`room-${id}`, loader, subscribe)
}

export function usePrediction(roomId: string) {
  const loader = useCallback(() => dataService.getPrediction(roomId), [roomId])
  const subscribe = useCallback((callback: () => void) => dataService.subscribeRoom(roomId, callback), [roomId])
  return useData<RoomBundle['prediction']>(`prediction-${roomId}`, loader, subscribe)
}

export function useReadings(roomId: string) {
  const loader = useCallback(() => dataService.getReadings(roomId), [roomId])
  const subscribe = useCallback((callback: () => void) => dataService.subscribeRoom(roomId, callback), [roomId])
  return useData<TemperaturePoint[]>(`readings-${roomId}`, loader, subscribe)
}

export function useOccupancyPattern(roomId: string) {
  const loader = useCallback(() => dataService.getOccupancyPattern(roomId), [roomId])
  const subscribe = useCallback((callback: () => void) => dataService.subscribeRoom(roomId, callback), [roomId])
  return useData<OccupancyPattern>(`pattern-${roomId}`, loader, subscribe)
}

export function useSettings() {
  const loader = useCallback(() => dataService.getSettings(), [])
  const subscribe = useCallback((callback: () => void) => dataService.subscribeAll(callback), [])
  return useData<RoomSettings[]>('settings', loader, subscribe)
}

export function useActivity(roomId: string) {
  const loader = useCallback(() => dataService.getActivity(roomId), [roomId])
  const subscribe = useCallback((callback: () => void) => dataService.subscribeRoom(roomId, callback), [roomId])
  return useData<ActivityEvent[]>(`activity-${roomId}`, loader, subscribe)
}

export function useAccuracy(roomId: string) {
  const loader = useCallback(() => dataService.getAccuracy(roomId), [roomId])
  const subscribe = useCallback((callback: () => void) => dataService.subscribeRoom(roomId, callback), [roomId])
  return useData<AccuracyPoint[]>(`accuracy-${roomId}`, loader, subscribe)
}