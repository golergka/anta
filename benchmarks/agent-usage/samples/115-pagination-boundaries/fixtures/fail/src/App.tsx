import { useState } from 'react'
export function App() {
  const [page, setPage] = useState(1)
  return (
    <main>
      <h1>Results</h1>
      <h2>Page {page}</h2>
      <button onClick={() => setPage((value) => Math.max(1, value - 1))}>
        Previous
      </button>
      <button onClick={() => setPage((value) => Math.min(3, value + 1))}>
        Next
      </button>
    </main>
  )
}
