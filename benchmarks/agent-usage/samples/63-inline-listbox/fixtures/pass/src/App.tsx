import { useState } from 'react'
export function App() {
  const items = ['North', 'East', 'Central', 'West', 'South']
  const enabled = [0, 1, 3, 4]
  const [index, setIndex] = useState(0)
  const [committed, setCommitted] = useState('North')
  const move = (step: number) => {
    const position = enabled.indexOf(index)
    setIndex(enabled[(position + step + enabled.length) % enabled.length])
  }
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      move(1)
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      move(-1)
    }
    if (event.key === 'Home') {
      event.preventDefault()
      setIndex(0)
    }
    if (event.key === 'End') {
      event.preventDefault()
      setIndex(4)
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      setCommitted(items[index])
    }
  }
  return (
    <main>
      <h1>Region</h1>
      <div
        role="listbox"
        aria-label="Deployment region"
        tabIndex={0}
        aria-activedescendant={`region-${index}`}
        onKeyDown={onKeyDown}
      >
        {items.map((item, itemIndex) => (
          <div
            id={`region-${itemIndex}`}
            key={item}
            role="option"
            aria-selected={index === itemIndex}
            aria-disabled={itemIndex === 2}
          >
            {item}
          </div>
        ))}
      </div>
      <p>Region: {committed}</p>
    </main>
  )
}
