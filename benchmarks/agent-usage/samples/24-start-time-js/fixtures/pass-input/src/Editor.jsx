import { useState } from 'react'
import { Button, Input, InputDate } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

function formatTime(value) {
  const match = String(value ?? '')
    .trim()
    .match(/^(\d{1,2}):(\d{1,2})$/)
  if (!match) return value

  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return value
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

export function App() {
  const [draft, setDraft] = useState({ date: '2026-06-10', time: '09:30' })
  const [saved, setSaved] = useState('')
  const update = (field) => (value) =>
    setDraft((previous) => ({ ...previous, [field]: value }))
  function save() {
    setSaved(JSON.stringify({ ...draft, time: formatTime(draft.time) }))
  }
  return (
    <main>
      <h1>Event editor</h1>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
        <InputDate
          label="Start date"
          value={draft.date}
          onValueChange={update('date')}
        />
        <Input
          label="Start time"
          value={draft.time}
          onValueChange={(_, { value }) => update('time')(value)}
          placeholder="HH:mm"
          inputMode="numeric"
          pattern="(?:[01]\d|2[0-3]):[0-5]\d"
          aria-label="Start time"
        />
      </div>
      <Button onClick={save}>Save</Button>
      <output aria-label="Saved draft">{saved}</output>
    </main>
  )
}
