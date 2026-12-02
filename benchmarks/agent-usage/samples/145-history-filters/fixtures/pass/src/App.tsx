import { useEffect, useState } from 'react'
export function App() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [applied, setApplied] = useState({ search: '', status: 'all' })
  const apply = () => {
    const next = { search, status }
    setApplied(next)
    history.pushState(next, '', `#${search}-${status}`)
  }
  useEffect(() => {
    const onpop = (event: PopStateEvent) =>
      event.state &&
      (setSearch(event.state.search),
      setStatus(event.state.status),
      setApplied(event.state))
    addEventListener('popstate', onpop)
    return () => removeEventListener('popstate', onpop)
  }, [])
  return (
    <main>
      <h1>Results</h1>
      <label>
        Search
        <input
          aria-label="Search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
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
      <button onClick={apply}>Apply filters</button>
      <p role="status">
        Showing {applied.search || 'all'} / {applied.status}
      </p>
    </main>
  )
}
