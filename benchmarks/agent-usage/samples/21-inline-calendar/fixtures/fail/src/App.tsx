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
        onValueChange={(_, attrs) => setDate(attrs.value ?? '')}
        aria-label="Choose a date"
      />
      <p>
        Draft date: <output>{date}</output>
      </p>
    </main>
  )
}
