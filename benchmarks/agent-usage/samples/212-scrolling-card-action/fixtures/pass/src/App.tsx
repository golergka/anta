import { useState } from 'react'
import { Card, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [t, setT] = useState('Before refresh')
  return (
    <Card
      header={
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Service health</span>
          <Button label="Refresh" onClick={() => setT('Updated just now')} />
        </div>
      }
      subtitle="Current incidents"
    >
      <div
        aria-label="Incident history"
        style={{ height: 100, overflow: 'auto' }}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i}>Incident {i + 1}</p>
        ))}
      </div>
      <p>Last refreshed: {t}</p>
    </Card>
  )
}
