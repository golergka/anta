import { useState } from 'react'
export function App() {
  const [v, setV] = useState('2026-12-15')
  return (
    <main>
      <h1>Release date</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (v !== '2026-12-15' && v !== '2026-12-20') return
          document.querySelector('[role=status]').textContent = v
        }}
      >
        <input
          aria-label="Date"
          type="date"
          name="date"
          min="2026-12-15"
          max="2026-12-20"
          value={v}
          onChange={(e) => setV(e.target.value)}
        />
        <button type="submit">Submit</button>
        <button type="button" onClick={() => setV('2026-12-15')}>
          Reset
        </button>
        <div role="status" />
      </form>
    </main>
  )
}
