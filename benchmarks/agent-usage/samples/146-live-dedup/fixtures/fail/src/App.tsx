import { useState } from 'react'
export function App() {
  const [items, setItems] = useState([
    { id: 'A', text: 'Build started' },
    { id: 'B', text: 'Tests passed' },
  ])
  const [selected, setSelected] = useState('B')
  const load = () =>
    setItems((old) => [
      ...old,
      { id: 'B', text: 'Tests passed' },
      { id: 'C', text: 'Deploy queued' },
    ])
  return (
    <main>
      <h1>Activity</h1>
      <button onClick={load}>Load updates</button>
      {items.map((item, index) => (
        <button
          key={`${item.id}-${index}`}
          aria-pressed={selected === item.id}
          onClick={() => setSelected(item.id)}
        >
          {item.text}
        </button>
      ))}
    </main>
  )
}
