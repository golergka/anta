import { useState } from 'react'
export function App() {
  const [v, setV] = useState(''),
    [ok, setOk] = useState(false)
  return (
    <main>
      <input
        aria-label="Username"
        value={v}
        onChange={(e) => {
          setV(e.target.value)
          setOk(false)
          setTimeout(() => setOk(e.target.value === 'ada'), 300)
        }}
      />
      <button disabled={!ok}>Submit</button>
    </main>
  )
}
