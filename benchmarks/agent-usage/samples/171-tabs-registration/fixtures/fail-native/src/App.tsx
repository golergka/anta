import { useState } from 'react'
export function App() {
  const [view, setView] = useState('Overview')
  const names = ['Overview', 'Activity', 'Settings']
  return <main><button onClick={() => setView('Activity')}>Jump to Activity</button><div role="tablist">
    {names.map(name => <button key={name} role="tab" aria-selected={view === name} onClick={() => setView(name)}
      onKeyDown={event => { if (event.key === 'Home') setView('Overview'); if (event.key === 'End') setView('Settings') }}>{name}</button>)}
    </div><h2>{view}</h2></main>
}
