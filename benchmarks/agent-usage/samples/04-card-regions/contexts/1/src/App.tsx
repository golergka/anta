import { Card } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return (
    <main style={{ margin: 24, maxWidth: 400 }}>
      <Card size="small">
        <div style={{ display: 'grid', gap: 12 }}>
          <div><strong>3.56k</strong> req/s</div>
          <svg aria-hidden="true" viewBox="0 0 320 80" style={{ width: '100%' }}>
            <path
              d="M0 64 L32 52 L64 59 L96 33 L128 43 L160 29 L192 40 L224 22 L256 29 L288 12 L320 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
          <div>Requests · avg 3.42k · max 4.18k</div>
        </div>
      </Card>
    </main>
  )
}
