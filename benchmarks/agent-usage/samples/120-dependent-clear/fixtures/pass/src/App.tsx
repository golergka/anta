import { useState } from 'react'
export function App() {
  const [c, setC] = useState('us'),
    [s, setS] = useState('ca')
  const change = (e) => {
    setC(e.target.value)
    setS('')
  }
  return (
    <main>
      <select aria-label="Country" value={c} onChange={change}>
        <option value="us">US</option>
        <option value="ca">Canada</option>
      </select>
      <select
        aria-label="State"
        value={s}
        onChange={(e) => setS(e.target.value)}
      >
        <option value="">Choose</option>
        {c === 'us' ? (
          <option value="ca">California</option>
        ) : (
          <option value="on">Ontario</option>
        )}
      </select>
      <p>
        {c === 'ca' ? 'Canada' : 'US'} /{' '}
        {s === 'on' ? 'Ontario' : s === 'ca' ? 'California' : ''}
      </p>
    </main>
  )
}
