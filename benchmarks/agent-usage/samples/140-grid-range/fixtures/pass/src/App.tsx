import { useState } from 'react'
const cells = Array.from(
  { length: 16 },
  (_, i) => `${String.fromCharCode(65 + Math.floor(i / 4))}${(i % 4) + 1}`,
)
export function App() {
  const [selected, setSelected] = useState<string[]>([])
  const [anchor, setAnchor] = useState('')
  const choose = (cell: string, shift: boolean) => {
    if (!shift || !anchor) {
      setSelected([cell])
      setAnchor(cell)
      return
    }
    const a = cells.indexOf(anchor),
      b = cells.indexOf(cell),
      ar = Math.floor(a / 4),
      ac = a % 4,
      br = Math.floor(b / 4),
      bc = b % 4
    const out = cells.filter((_, i) => {
      const r = Math.floor(i / 4),
        c = i % 4
      return (
        r >= Math.min(ar, br) &&
        r <= Math.max(ar, br) &&
        c >= Math.min(ac, bc) &&
        c <= Math.max(ac, bc)
      )
    })
    setSelected(out)
  }
  return (
    <main>
      <h1>Seats</h1>
      <div role="grid">
        {cells.map((cell) => (
          <button
            role="gridcell"
            aria-selected={selected.includes(cell)}
            key={cell}
            onClick={(event) => choose(cell, event.shiftKey)}
          >
            {cell}
          </button>
        ))}
      </div>
      <p role="status">Selected: {selected.length}</p>
    </main>
  )
}
