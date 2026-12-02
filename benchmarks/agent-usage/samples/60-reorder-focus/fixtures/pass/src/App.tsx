import { useLayoutEffect, useState } from 'react'
export function App() {
  const [jobs, setJobs] = useState([
    'Import customers',
    'Generate report',
    'Send digest',
  ])
  const [focusJob, setFocusJob] = useState('')
  useLayoutEffect(() => {
    if (!focusJob) return
    document
      .querySelector(`[data-job="${focusJob}"] button:not([disabled])`)
      ?.focus()
    setFocusJob('')
  }, [jobs, focusJob])
  const move = (index: number, delta: number) => {
    setFocusJob(jobs[index])
    setJobs((items) => {
      const next = [...items]
      ;[next[index], next[index + delta]] = [next[index + delta], next[index]]
      return next
    })
  }
  return (
    <main>
      <h1>Queued jobs</h1>
      {jobs.map((job, index) => (
        <div key={job} data-job={job}>
          <span>{job}</span>
          <button disabled={index === 0} onClick={() => move(index, -1)}>
            Move up
          </button>
          <button
            disabled={index === jobs.length - 1}
            onClick={() => move(index, 1)}
          >
            Move down
          </button>
        </div>
      ))}
    </main>
  )
}
