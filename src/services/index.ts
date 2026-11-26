import type { DataService } from './DataService'
import { mockService } from './mockService'
import { supabaseService } from './supabaseService'

const useMock = import.meta.env.VITE_USE_MOCK !== 'false'
export const dataService: DataService = useMock ? mockService : supabaseService
export const dataMode: 'mock' | 'supabase' = useMock ? 'mock' : 'supabase'