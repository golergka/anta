import { useState } from 'react'
export function App() {
  const [draft, setDraft] = useState(''),
    [v, setV] = useState('Website')
  return (
    <main>
      <h1>Project</h1>
      <input
        role="combobox"
        aria-label="Project"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setDraft('')
          if (e.key === 'Enter' && draft.toLowerCase().includes('mobile'))
            setV('Mobile app')
        }}
      />
      <p>Selected: {v}</p>
    </main>
  )
}
