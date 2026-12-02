import { useState } from 'react'
const initial = [
  { id: 'A', text: 'Build started' },
  { id: 'B', text: 'Tests passed' },
]
export function App() {
  const [items, setItems] = useState(initial)
  const [selected, setSelected] = useState('B')
  const load = () =>
    setItems((old) => {
      const merged = new Map(old.map((item) => [item.id, item]))
      ;[
        { id: 'B', text: 'Tests passed' },
        { id: 'C', text: 'Deploy queued' },
      ].forEach((item) => merged.set(item.id, item))
      return [...merged.values()]
    })
  return (
    <main>
      <h1>Activity</h1>
      <button onClick={load}>Load updates</button>
      {items.map((item) => (
        <button
          key={item.id}
          aria-pressed={selected === item.id}
          onClick={() => setSelected(item.id)}
        >
          {item.text}
        </button>
      ))}
    </main>
  )
}
