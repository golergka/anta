import { useState } from 'react'
import { Tabs, Input } from '@antadesign/anta'
import '@antadesign/anta/elements/a-input'
import '@antadesign/anta/elements/a-tabs'
import '@antadesign/anta/bundle.css'
const items = [
  { text: 'Deploy note', kind: 'Timeline' },
  { text: 'Mention from Alex', kind: 'Mentions' },
  { text: 'Build finished', kind: 'Timeline' },
]
export function App() {
  const [q, setQ] = useState('')
  const [view, setView] = useState('Timeline')
  const shown = items.filter(
    (i) => i.kind === view && i.text.toLowerCase().includes(q.toLowerCase()),
  )
  return (
    <main>
      <h1>Activity</h1>
      <Tabs
        label="Activity view"
        value={view}
        options={[
          { value: 'Timeline', label: 'Timeline' },
          { value: 'Mentions', label: 'Mentions' },
        ]}
        onStateChange={(_e, { next }) => setView(next)}
      />
      <Input
        aria-label="Search activity"
        value={q}
        onValueChange={(_e, { value }) => setQ(value)}
      />
      <h2>{view} activity</h2>
      <ul aria-label="Activity items">
        {shown.map((i) => (
          <li key={i.text}>{i.text}</li>
        ))}
      </ul>
    </main>
  )
}
