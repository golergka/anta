import { useState } from 'react'
export function App() {
  const [on, setOn] = useState<string[]>([])
  return (
    <main>
      <h1>Editor</h1>
      <div role="toolbar">
        {['Bold', 'Italic', 'Code'].map((name) => (
          <button
            key={name}
            aria-pressed={on.includes(name)}
            onClick={() =>
              setOn((items) =>
                items.includes(name)
                  ? items.filter((item) => item !== name)
                  : [...items, name],
              )
            }
          >
            {name}
          </button>
        ))}
      </div>
    </main>
  )
}
