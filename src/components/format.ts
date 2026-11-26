export function formatTime(date: Date) {
  return date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false })
}

export function relativeMinutes(date: Date, reference = new Date()) {
  const minutes = Math.max(0, Math.round((date.getTime() - reference.getTime()) / 60_000))
  if (minutes < 60) return `en ${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `en ${hours} h ${rest} min` : `en ${hours} h`
}