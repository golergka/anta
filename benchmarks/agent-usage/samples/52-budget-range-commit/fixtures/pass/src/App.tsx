import { useRef, useState } from 'react'

type Range = [number, number]

export function App() {
  const [draft, setDraft] = useState<Range>([20, 80])
  const [report, setReport] = useState<Range>([20, 80])
  const dragging = useRef(false)

  function update(index: number, value: number) {
    const next: Range = [...draft]
    next[index] = value
    setDraft(next)
    if (!dragging.current) setReport(next)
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
            onPointerDown={() => {
              dragging.current = true
            }}
            onPointerUp={() => {
              dragging.current = false
              setReport(draft)
            }}
          />
        </label>
      ))}
      <p>Draft range: {draft.join(' to ')}</p>
      <p>Report range: {report.join(' to ')}</p>
    </main>
  )
}
