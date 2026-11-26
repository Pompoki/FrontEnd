export function TempProgress({ current, ideal, progress }: { current: number; ideal: number; progress?: number }) {
  const value = Math.max(0, Math.min(100, progress ?? ((29 - current) / Math.max(1, 29 - ideal)) * 100))
  return <div className="temp-progress" aria-label={`Temperatura al ${Math.round(value)} por ciento de la ideal`}><span style={{ width: `${value}%` }} /></div>
}