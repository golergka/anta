import { useState } from 'react'
export function App() {
  const [v, setV] = useState('09:30')
  return (
    <main>
      <h1>Reminder time</h1>
      <input
        aria-label="Reminder time"
        type="time"
        value={v}
        onChange={(e) => setV(e.target.value)}
      />
      <p>Time: {v || '00:00'}</p>
    </main>
  )
}
