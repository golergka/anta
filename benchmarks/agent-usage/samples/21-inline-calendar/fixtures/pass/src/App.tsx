import { useState } from 'react'
import { Calendar } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [date, setDate] = useState('2026-06-10')
  return (
    <main>
      <h1>Schedule</h1>
      <Calendar
        value={date}
        onStateChange={(_, { next }) => setDate(next ?? '')}
      />
      <p>
        Draft date: <output>{date}</output>
      </p>
    </main>
  )
}
