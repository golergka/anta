import { useState } from 'react'
export function App() {
  const [view, setView] = useState('Overview')
  const names = ['Overview', 'Activity', 'Settings']
  function move(name: string) {
    setView(name)
    document.querySelector<HTMLElement>(`[data-tab="${name}"]`)?.focus()
  }
  return (
    <main>
      <button onClick={() => setView('Activity')}>Jump to Activity</button>
      <div role="tablist">
        {names.map((name, index) => (
          <button
            key={name}
            data-tab={name}
            role="tab"
            aria-selected={view === name}
            onClick={() => setView(name)}
            onKeyDown={(event) => {
              if (event.key === 'Home') move('Overview')
              if (event.key === 'End') move('Settings')
              if (event.key === 'ArrowRight')
                move(names[(index + 1) % names.length])
              if (event.key === 'ArrowLeft')
                move(names[(index + names.length - 1) % names.length])
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <h2>{view}</h2>
    </main>
  )
}
