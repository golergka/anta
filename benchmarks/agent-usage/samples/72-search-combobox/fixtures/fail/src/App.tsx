import { useState } from 'react'
export function App() {
  const [v, setV] = useState('Website')
  return (
    <main>
      <h1>Project</h1>
      <input
        role="combobox"
        aria-label="Project"
        value={v}
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && setV('Mobile app')}
      />
      <p>Selected: {v}</p>
    </main>
  )
}
