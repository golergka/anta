import { useState } from 'react'
import { Card, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [opened, setOpened] = useState(false)
  return (
    <main>
      <h1>Services</h1>
      <Card>
        <div>
          <strong>API health</strong>
          <Button label="View report" onClick={() => setOpened(true)} />
          <p>Last 24 hours</p>
        </div>
        <p>99.98%</p>
        {opened && <p>Report opened</p>}
      </Card>
    </main>
  )
}
