import { useState } from 'react'
const items = ['Build', 'Browse', 'Deploy', 'Delete']
export function App() {
  const [index, setIndex] = useState(0)
  const onKeyDown = (event: React.KeyboardEvent) => {
    const matches = items
      .map((item, i) =>
        item.toLowerCase().startsWith(event.key.toLowerCase()) ? i : -1,
      )
      .filter((i) => i >= 0)
    if (!matches.length) return
    event.preventDefault()
    const next = matches.indexOf(index)
    setIndex(matches[(next + 1) % matches.length])
  }
  return (
    <main>
      <h1>Commands</h1>
      <div
        role="listbox"
        tabIndex={0}
        aria-label="Commands"
        aria-activedescendant={`command-${index}`}
        onKeyDown={onKeyDown}
      >
        {items.map((item, i) => (
          <div
            role="option"
            id={`command-${i}`}
            aria-selected={i === index}
            key={item}
          >
            {item}
          </div>
        ))}
      </div>
    </main>
  )
}
