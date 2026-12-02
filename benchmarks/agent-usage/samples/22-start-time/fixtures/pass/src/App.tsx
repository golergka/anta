import { useState } from 'react'
import { Button, InputDate, InputTime } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [date, setDate] = useState('2026-06-10')
  const [time, setTime] = useState('09:30')
  const [saved, setSaved] = useState('')
  function save() {
    setSaved(JSON.stringify({ date, time }))
  }
  return (
    <main>
      <h1>Event editor</h1>
      <InputDate label="Start date" value={date} onValueChange={setDate} />
      <InputTime
        label="Start time"
        hour12={false}
        value={time}
        onValueChange={(_, detail) => setTime(detail.value)}
      />
      <Button onClick={save}>Save</Button>
      <output aria-label="Saved draft">{saved}</output>
    </main>
  )
}
