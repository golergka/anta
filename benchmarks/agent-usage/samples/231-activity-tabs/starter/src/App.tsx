import { useState } from 'react'
import { Input } from '@antadesign/anta'
import '@antadesign/anta/elements/a-input'
import '@antadesign/anta/bundle.css'
const items = [
  { text: 'Deploy note', kind: 'Timeline' },
  { text: 'Mention from Alex', kind: 'Mentions' },
  { text: 'Build finished', kind: 'Timeline' },
]
export function App() {
  const [q, setQ] = useState('')
  return (
    <main>
      <h1>Activity</h1>
      <Input
        aria-label="Search activity"
        value={q}
        onValueChange={(_e, { value }) => setQ(value)}
      />
      <ul>
        {items
          .filter((i) => i.text.toLowerCase().includes(q.toLowerCase()))
          .map((i) => (
            <li key={i.text}>{i.text}</li>
          ))}
      </ul>
      <p>Existing activity list</p>
    </main>
  )
}
