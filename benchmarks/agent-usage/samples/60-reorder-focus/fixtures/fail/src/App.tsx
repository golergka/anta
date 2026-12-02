import { useState } from 'react'
export function App() {
  const [jobs, setJobs] = useState([
    'Import customers',
    'Generate report',
    'Send digest',
  ])
  const move = (index: number, delta: number) =>
    setJobs((items) => {
      const next = [...items]
      ;[next[index], next[index + delta]] = [next[index + delta], next[index]]
      return next
    })
  return (
    <main>
      <h1>Queued jobs</h1>
      {jobs.map((job, index) => (
        <div key={job} data-job={job}>
          <span>{job}</span>
          <div
            role="button"
            tabIndex={index === 0 ? -1 : 0}
            onClick={() => move(index, -1)}
          >
            Move up
          </div>
          <div
            role="button"
            tabIndex={index === jobs.length - 1 ? -1 : 0}
            onClick={() => move(index, 1)}
          >
            Move down
          </div>
        </div>
      ))}
    </main>
  )
}
