import { useState } from 'react'
export function App() {
  const [on, setOn] = useState('')
  return (
    <main>
      <h1>Editor</h1>
      <div role="toolbar">
        {['Bold', 'Italic', 'Code'].map((name) => (
          <button
            key={name}
            aria-pressed={on === name}
            onClick={() => setOn(name)}
          >
            {name}
          </button>
        ))}
      </div>
    </main>
  )
}
