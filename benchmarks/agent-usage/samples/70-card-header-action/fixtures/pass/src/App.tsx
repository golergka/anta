import { useState } from 'react'
import { Card, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [opened, setOpened] = useState(false)
  return (
    <main>
      <h1>Services</h1>
      <Card
        header={
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <span>API health</span>
            <Button label="View report" onClick={() => setOpened(true)} />
          </div>
        }
        subtitle="Last 24 hours"
      >
        <p>99.98%</p>
        {opened && <p>Report opened</p>}
      </Card>
    </main>
  )
}
