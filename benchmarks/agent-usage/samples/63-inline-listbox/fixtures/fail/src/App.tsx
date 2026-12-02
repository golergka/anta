import { useState } from 'react'
export function App() {
  const items = ['North', 'East', 'Central', 'West', 'South']
  const [index, setIndex] = useState(0)
  const [committed, setCommitted] = useState('North')
  return (
    <main>
      <h1>Region</h1>
      <div
        role="listbox"
        aria-label="Deployment region"
        tabIndex={0}
        aria-activedescendant={`region-${index}`}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') setIndex(Math.min(index + 1, 4))
          if (event.key === 'ArrowLeft') setIndex(Math.max(index - 1, 0))
          if (event.key === 'Home') setIndex(0)
          if (event.key === 'End') setIndex(4)
          if (event.key === 'Enter') setCommitted(items[index])
        }}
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
