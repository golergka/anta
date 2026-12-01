import { Card } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const metrics = [
  {
    id: 'volume',
    reading: '3.56k',
    units: 'req/s',
    line: 'M0 64 L40 53 L80 62 L120 33 L160 40 L200 21 L240 28 L280 14 L320 19',
    legend: 'Requests · avg 3.42k · max 4.18k',
  },
  {
    id: 'latency',
    reading: '284',
    units: 'ms',
    line: 'M0 41 L40 28 L80 44 L120 39 L160 53 L200 28 L240 37 L280 32 L320 42',
    legend: 'p95 latency · avg 241 ms · max 387 ms',
  },
]

export function App() {
  return (
    <main style={{ margin: 24, maxWidth: 800 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
        {metrics.map(metric => (
          <Card key={metric.id} size="small">
            <div style={{ display: 'grid', gap: 12 }}>
              <div><strong>{metric.reading}</strong> {metric.units}</div>
              <svg aria-hidden="true" viewBox="0 0 320 80" style={{ width: '100%' }}>
                <path d={metric.line} fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
              <div>{metric.legend}</div>
            </div>
          </Card>
        ))}
      </div>
    </main>
  )
}
