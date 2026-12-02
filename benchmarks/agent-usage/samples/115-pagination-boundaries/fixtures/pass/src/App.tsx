import { useState } from 'react'
export function App() {
  const [page, setPage] = useState(1)
  return (
    <main>
      <h1>Results</h1>
      <h2>Page {page}</h2>
      <button
        disabled={page === 1}
        onClick={() => setPage((value) => Math.max(1, value - 1))}
      >
        Previous
      </button>
      <button
        disabled={page === 3}
        onClick={() => setPage((value) => Math.min(3, value + 1))}
      >
        Next
      </button>
    </main>
  )
}
