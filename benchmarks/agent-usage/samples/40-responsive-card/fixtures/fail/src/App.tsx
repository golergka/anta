import { useState } from 'react'
import { Card } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [opened, setOpened] = useState(false)
  return (
    <Card style={{ width: 220 }}>
      <div style={{ width: 420 }}>
        <b>API health</b>
        <small>Last 24 hours</small>
        <p>99.98%</p>
        <button aria-label="View report" onClick={() => setOpened(true)}>
          View report
        </button>
        {opened && <p>Report opened</p>}
      </div>
    </Card>
  )
}
