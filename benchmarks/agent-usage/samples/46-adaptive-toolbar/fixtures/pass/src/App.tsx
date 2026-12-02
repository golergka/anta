import { useState } from 'react'
import { Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [status, setStatus] = useState('')
  return (
    <main>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          alignItems: 'center',
        }}
      >
        <Button label="Filter" />
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            marginInlineStart: 'auto',
          }}
        >
          <Button
            label="Refresh"
            onClick={() => setStatus('Updated just now')}
          />
          <Button label="Export" onClick={() => setStatus('Export started')} />
        </div>
      </div>
      <p>{status}</p>
    </main>
  )
}
