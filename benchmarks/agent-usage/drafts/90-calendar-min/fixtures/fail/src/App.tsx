import { useState } from 'react'
import { Calendar } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const policy = { firstAvailable: '06/15/2026' }

export function App() {
  const [selected, setSelected] = useState('2026-06-20')
  return <main>
    <h1>Reservations</h1>
    <p>First available: {policy.firstAvailable}</p>
    <Calendar aria-label="Available days" defaultValue="2026-06-20" min={policy.firstAvailable} onValueChange={(_, detail) => setSelected(detail.value ?? "")} />
    <p>Selected day: <output aria-label="Selected day">{selected}</output></p>
  </main>
}
