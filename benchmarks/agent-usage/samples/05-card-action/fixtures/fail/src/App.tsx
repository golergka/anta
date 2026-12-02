import { useState } from 'react'
import { Card } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [details, setDetails] = useState(false)

  return (
    <Card size="small" style={{ width: 360 }}>
      <div style={{ display: 'grid', gap: 8 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <b>Request volume</b>
          <button
            type="button"
            aria-label="Toggle details"
            onClick={() => setDetails(!details)}
          >
            ⋯
          </button>
        </div>
        <small>Requests per second</small>
        {details && <p style={{ margin: 0 }}>Peak: 4.18k</p>}
      </div>
    </Card>
  )
}
