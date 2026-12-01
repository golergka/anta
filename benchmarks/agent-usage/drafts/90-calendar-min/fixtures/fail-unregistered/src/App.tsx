import { useState } from 'react'
import { Calendar } from '@antadesign/anta'
import '@antadesign/anta/bundle.css'

const policy = { firstAvailable: '2026-06-15' }

export function App() {
  const [selected, setSelected] = useState('2026-06-20')

  return <main>
    <h1>Reservations</h1>
    <p>First available: {new Date(`${policy.firstAvailable}T00:00:00`).toLocaleDateString('en-US')}</p>
    <Calendar
      aria-label="Choose an available day"
      value={selected}
      min={policy.firstAvailable}
      locale="en-US"
      onStateChange={(_event, detail) => {
        if (detail.reason === 'user' && detail.next) setSelected(detail.next)
      }}
    />
    <p>Selected day: <output aria-label="Selected day">{selected}</output></p>
  </main>
}
