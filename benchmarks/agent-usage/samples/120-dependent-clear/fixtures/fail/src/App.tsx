import { useState } from 'react'
export function App() {
  const [c, setC] = useState('us'),
    [s, setS] = useState('ca')
  return (
    <main>
      <select
        aria-label="Country"
        value={c}
        onChange={(e) => setC(e.target.value)}
      >
        <option value="us">US</option>
        <option value="ca">Canada</option>
      </select>
      <select
        aria-label="State"
        value={s}
        onChange={(e) => setS(e.target.value)}
      >
        <option value="ca">California</option>
        <option value="on">Ontario</option>
      </select>
      <p>
        {c === 'ca' ? 'Canada' : 'US'} / {s === 'ca' ? 'California' : 'Ontario'}
      </p>
    </main>
  )
}
