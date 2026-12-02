import { useState } from 'react'
import { Tabs } from '@antadesign/anta'
import '@antadesign/anta/bundle.css'
export function App() {
  const [view, setView] = useState('overview')
  return (
    <main>
      <button onClick={() => setView('activity')}>Jump to Activity</button>
      <Tabs
        label="Views"
        value={view}
        options={['overview', 'activity', 'settings'].map((value) => ({
          value,
          label: value[0].toUpperCase() + value.slice(1),
        }))}
        onStateChange={(_, { next }) => next && setView(next)}
      />
      <h2>{view[0].toUpperCase() + view.slice(1)}</h2>
    </main>
  )
}
