import { useState } from 'react'
const items = ['Build', 'Browse', 'Deploy', 'Delete']
export function App() {
  const [index, setIndex] = useState(0)
  return (
    <main>
      <h1>Commands</h1>
      <div role="listbox" tabIndex={0} aria-label="Commands">
        {items.map((item, i) => (
          <div role="option" aria-selected={i === index} key={item}>
            {item}
          </div>
        ))}
      </div>
    </main>
  )
}
