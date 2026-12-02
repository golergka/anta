import { useState } from 'react'
import { Tabs } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [view, setView] = useState('overview')
  return (
    <main>
      <button onClick={() => setView('activity')}>Jump to Activity</button>
      <div
        onKeyDownCapture={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault()
            event.stopPropagation()
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Home' || event.key === 'End') {
            const name = event.key === 'Home' ? 'overview' : 'settings'
            setView(name)
            const tabs =
              event.currentTarget.querySelectorAll<HTMLElement>('[role=tab]')
            ;(event.key === 'Home' ? tabs[0] : tabs[tabs.length - 1])?.focus()
          }
        }}
      >
        <Tabs
          label="Views"
          value={view}
          options={['overview', 'activity', 'settings'].map((value) => ({
            value,
            label: value[0].toUpperCase() + value.slice(1),
          }))}
          onStateChange={(_, { next }) => next && setView(next)}
        />
      </div>
      <h2>{view[0].toUpperCase() + view.slice(1)}</h2>
    </main>
  )
}
