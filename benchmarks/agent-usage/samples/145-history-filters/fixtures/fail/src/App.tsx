import { useState } from 'react'
export function App() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  return (
    <main>
      <h1>Results</h1>
      <label>
        Search
        <input
          aria-label="Search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            history.pushState(
              { search: event.target.value, status },
              '',
              `#${event.target.value}`,
            )
          }}
        />
      </label>
      <label>
        Status
        <select
          aria-label="Status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="all">All</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </select>
      </label>
      <button>Apply filters</button>
      <p role="status">
        Showing {search || 'all'} / {status}
      </p>
    </main>
  )
}
