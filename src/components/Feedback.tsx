import { AlertCircle, LoaderCircle } from 'lucide-react'

export function LoadingState() {
  return <div className="loading-grid" aria-label="Cargando"><div className="skeleton skeleton-wide" /><div className="skeleton" /><div className="skeleton" /></div>
}

export function ErrorState({ message, retry }: { message: string; retry: () => void }) {
  return <div className="state-panel error-state"><AlertCircle size={22} /><div><strong>No pudimos cargar estos datos</strong><p>{message}</p><button onClick={retry}>Volver a intentar</button></div></div>
}

export function BusyLabel() {
  return <span className="busy-label"><LoaderCircle size={14} /> Guardando…</span>
}