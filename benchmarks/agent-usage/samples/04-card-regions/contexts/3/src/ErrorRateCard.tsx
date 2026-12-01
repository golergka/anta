import { Card } from '@antadesign/anta/bundle'

export function ErrorRateCard() {
  return (
    <Card size="small">
      <div className="chart-head" style={{ display: 'grid', gap: 4 }}>
        <b>Error rate</b>
        <small>Percentage of failed requests</small>
      </div>
      <div><strong>0.42%</strong></div>
      <svg aria-hidden="true" viewBox="0 0 320 80" style={{ width: '100%' }}>
        <path
          d="M0 55 L64 52 L128 58 L192 24 L256 36 L320 42"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
    </Card>
  )
}
