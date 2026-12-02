import { useState } from 'react'
import { Button, InputDate, InputTime } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

function formatTime(value) {
  const match = String(value ?? '').match(/^(\d{1,2}):(\d{2})$/)
  return match ? `${match[1].padStart(2, '0')}:${match[2]}` : ''
}

export function App() {
  const [draft, setDraft] = useState({ date: '2026-06-10', time: '09:30' })
  const [saved, setSaved] = useState('')
  const update = (field) => (value) =>
    setDraft((previous) => ({ ...previous, [field]: value }))
  const updateTime = (value) => update('time')(formatTime(value))
  function save() {
    setSaved(JSON.stringify(draft))
  }
  return (
    <main>
      <h1>Event editor</h1>
      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputDate
          label="Start date"
          value={draft.date}
          onValueChange={update('date')}
        />
        <InputTime
          label="Start time"
          value={draft.time}
          hour12={false}
          onValueChange={updateTime}
        />
      </div>
      <Button onClick={save}>Save</Button>
      <output aria-label="Saved draft">{saved}</output>
    </main>
  )
}
