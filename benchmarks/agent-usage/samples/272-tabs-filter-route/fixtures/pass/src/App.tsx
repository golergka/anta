import { useState } from 'react'
import { Tabs } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const records = ['Build error', 'Deployment completed', 'Network error']

export function App() {
  const [view, setView] = useState('overview')
  const [query, setQuery] = useState('')
  return (
    <main>
      <Tabs
        label="Report views"
        value={view}
        options={[
          { value: 'overview', label: 'Overview' },
          { value: 'activity', label: 'Activity' },
        ]}
        onStateChange={(_event, { next }) => {
          if (!next) return
          setView(next)
          const url = new URL(location.href)
          url.searchParams.set('view', next)
          history.pushState({}, '', url)
        }}
      />
      <label>
        Filter{' '}
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      {view === 'activity' ? (
        <ul>
          {records
            .filter((record) =>
              record.toLowerCase().includes(query.toLowerCase()),
            )
            .map((record) => (
              <li key={record}>{record}</li>
            ))}
        </ul>
      ) : (
        <h1>Overview</h1>
      )}
    </main>
  )
}
