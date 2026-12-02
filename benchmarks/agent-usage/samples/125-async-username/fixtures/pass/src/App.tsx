import { useState } from 'react'
export function App() {
  const [value, setValue] = useState(''), [ok, setOk] = useState(false), [submitted, setSubmitted] = useState(false)
  return <main><form onSubmit={event => { event.preventDefault(); setSubmitted(true) }}>
    <input aria-label="Username" value={value} onChange={event => {
      const next = event.target.value
      setValue(next); setOk(false); setTimeout(() => setOk(next === 'ada'), 300)
    }} /><button disabled={!ok}>Submit</button>
  </form>{submitted && <p role="status">Submitted</p>}</main>
}
