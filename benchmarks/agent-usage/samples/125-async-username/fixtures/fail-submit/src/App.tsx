import { useState } from 'react'
export function App() {
  const [value, setValue] = useState(''), [ok, setOk] = useState(false), [submitted, setSubmitted] = useState(false)
  return <main><div>
    <input aria-label="Username" value={value} onChange={event => {
      const next = event.target.value
      setValue(next); setOk(false); setTimeout(() => setOk(next === 'ada'), 300)
    }} /><button type="button" disabled={!ok}>Submit</button>
  </div>{submitted && <p role="status">Submitted</p>}</main>
}
