import { useState } from 'react'
import { InputDate } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [date, setDate] = useState('2026-06-10')
  return (
    <main>
      <h1>Schedule</h1>
      <InputDate label="Date" value={date} onValueChange={setDate} />
      <p>
        Draft date: <output>{date}</output>
      </p>
    </main>
  )
}
