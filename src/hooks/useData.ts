import { useCallback, useEffect, useState } from 'react'
import { dataService } from '../services'

export interface Resource<T> {
  data: T | null
  loading: boolean
  error: string | null
  refresh: () => void
}

export function useData<T>(key: string, loader: () => Promise<T>, subscribe: (callback: () => void) => () => void): Resource<T> {
  const [state, setState] = useState<{ key: string; data: T | null; loading: boolean; error: string | null }>({ key: '', data: null, loading: true, error: null })
  const [version, setVersion] = useState(0)
  const refresh = useCallback(() => {
    setState((current) => current.key === key
      ? { ...current, loading: true, error: null }
      : { key, data: null, loading: true, error: null })
    setVersion((value) => value + 1)
  }, [key])

  useEffect(() => {
    let active = true
    loader().then((result) => {
      if (active) setState({ key, data: result, loading: false, error: null })
    }).catch((reason: unknown) => {
      if (active) setState({ key, data: null, loading: false, error: reason instanceof Error ? reason.message : 'No se pudieron cargar los datos.' })
    })
    return () => { active = false }
  }, [key, loader, version])

  useEffect(() => subscribe(refresh), [key, refresh, subscribe])
  const matchesKey = state.key === key
  return { data: matchesKey ? state.data : null, loading: !matchesKey || state.loading, error: matchesKey ? state.error : null, refresh }
}

export { dataService }