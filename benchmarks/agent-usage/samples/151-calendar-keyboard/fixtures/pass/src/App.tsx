import { useState } from 'react'
const days = [
  'January 1, 2026',
  'January 2, 2026',
  'January 3, 2026',
  'January 4, 2026',
  'January 5, 2026',
]
export function App() {
  const [focused, setFocused] = useState(1)
  const [selected, setSelected] = useState(1)
  const move = () => setFocused(4)
  return (
    <main>
      <h1>January 2026</h1>
      <div
        role="grid"
        aria-label="January 2026"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            move()
          }
          if (event.key === 'Enter') {
            event.preventDefault()
            setSelected(focused)
          }
        }}
      >
        {days.map((day, i) => (
          <div
            role="gridcell"
            id={`day-${i}`}
            aria-selected={selected === i}
            aria-disabled={i === 2 || i === 3}
            key={day}
          >
            {day}
          </div>
        ))}
      </div>
      <p role="status">Selected: {days[selected]}</p>
    </main>
  )
}
