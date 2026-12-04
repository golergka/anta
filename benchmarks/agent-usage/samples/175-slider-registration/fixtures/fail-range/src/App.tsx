import { useState } from 'react'
export function App() {
  const [value, setValue] = useState(40)
  return (
    <main>
      <label>
        Volume
        <input
          type="range"
          min="0"
          max="110"
          step="10"
          value={value}
          onChange={(event) => setValue(Number(event.target.value))}
        />
      </label>
      <p>{value}</p>
    </main>
  )
}
