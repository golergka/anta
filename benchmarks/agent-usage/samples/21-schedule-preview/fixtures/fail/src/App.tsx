import { useState } from 'react'
import { InputDate, InputTime } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [date, setDate] = useState('2026-12-01')
  const [time, setTime] = useState('09:30')
  return (
    <main>
      <InputDate label="Start date" value={date} onValueChange={setDate} />
      <InputTime
        label="Start time"
        hour12={false}
        value={typeof time === 'string' ? time : ''}
        onValueChange={setTime}
      />
      <section aria-label="Preview">
        {date} at {String(time)}
      </section>
      <button
        type="button"
        onClick={() => {
          setDate('2026-12-01')
          setTime('09:30')
        }}
      >
        Reset schedule
      </button>
    </main>
  )
}
