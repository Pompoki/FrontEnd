export function ConfidenceBadge({ confidence }: { confidence: number }) {
  const level = confidence >= 0.8 ? 'Alta' : confidence >= 0.65 ? 'Media' : 'Baja'
  return <span className={`confidence confidence-${level.toLowerCase()}`}><span className="confidence-dot" /> Confianza {level} <small>{Math.round(confidence * 100)}%</small></span>
}