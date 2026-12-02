import { useState } from 'react'

type Range = [number, number]

export function App() {
  const [draft, setDraft] = useState<Range>([20, 80])

  function update(index: number, value: number) {
    const next: Range = [...draft]
    next[index] = value
    setDraft(next)
  }

  return (
    <main>
      {['Minimum', 'Maximum'].map((label, index) => (
        <label key={label} style={{ display: 'block' }}>
          {label}
          <input
            type="range"
            min={0}
            max={100}
            step={10}
            value={draft[index]}
            style={{ width: 290 }}
            onChange={(event) => update(index, event.target.valueAsNumber)}
          />
        </label>
      ))}
      <p>Draft range: {draft.join(' to ')}</p>
      <p>Report range: {draft.join(' to ')}</p>
    </main>
  )
}
