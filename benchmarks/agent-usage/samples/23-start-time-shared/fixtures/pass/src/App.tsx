import { useState } from 'react'
import { Button, InputDate, InputTime } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

type Draft = { date: string; time: string }

export function App() {
  const [draft, setDraft] = useState<Draft>({
    date: '2026-06-10',
    time: '09:30',
  })
  const [saved, setSaved] = useState('')
  const update = (field: keyof Draft) => (value: string) =>
    setDraft((previous) => ({ ...previous, [field]: value }))
  function save() {
    setSaved(JSON.stringify(draft))
  }
  return (
    <main>
      <h1>Event editor</h1>
      <InputDate
        label="Start date"
        value={draft.date}
        onValueChange={update('date')}
      />
      <InputTime
        label="Start time"
        hour12={false}
        value={draft.time}
        onValueChange={(_, { value }) => update('time')(value)}
      />
      <Button onClick={save}>Save</Button>
      <output aria-label="Saved draft">{saved}</output>
    </main>
  )
}
