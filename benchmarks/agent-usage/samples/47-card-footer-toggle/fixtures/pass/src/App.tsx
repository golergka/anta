import { useState } from 'react'
import { Card, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [open, setOpen] = useState(false)
  return (
    <Card
      header="Backup options"
      footer={<Button label="Show details" onClick={() => setOpen(!open)} />}
    >
      <p>Choose where backups are stored</p>
      {open && (
        <>
          <p>Daily snapshots</p>
          <p>Weekly snapshots</p>
        </>
      )}
    </Card>
  )
}
