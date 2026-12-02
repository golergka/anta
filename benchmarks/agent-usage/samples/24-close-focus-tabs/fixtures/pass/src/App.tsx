import { useState } from 'react'
import { Tabs } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [open, setOpen] = useState(['README.md', 'query.sql'])
  const [active, setActive] = useState('README.md')
  const close = (name: string) => {
    const remaining = open.filter((item) => item !== name)
    setOpen(remaining)
    if (name === active && remaining[0]) {
      setActive(remaining[0])
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLElement>(`a-tab[value=\"${remaining[0]}\"]`)
          ?.focus(),
      )
    }
  }
  return (
    <main>
      <h1>Editor</h1>
      <Tabs
        label="Open files"
        value={active}
        options={open.map((value) => ({ value, label: value }))}
        onStateChange={(_, { next }) => next && setActive(next)}
      />
      {open.map((name) => (
        <button
          key={name}
          aria-label={`Close ${name}`}
          onClick={() => close(name)}
        >
          ×
        </button>
      ))}
      <h2>{active}</h2>
    </main>
  )
}
