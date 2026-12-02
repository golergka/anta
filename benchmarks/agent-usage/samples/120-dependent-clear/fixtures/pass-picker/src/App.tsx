import { useState } from 'react'

function Picker({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false)
  return (
    <div onKeyDown={event => { if (event.key === 'Escape') setOpen(false) }}>
      <button aria-expanded={open} aria-haspopup="listbox" onClick={() => setOpen(!open)}>
        {label}: {value || 'Choose'}
      </button>
      {open && <div role="listbox" aria-label={label}>
        {options.map(option => <button key={option} role="option" aria-selected={value === option}
          onClick={() => { onChange(option); setOpen(false) }}>{option}</button>)}
      </div>}
    </div>
  )
}

export function App() {
  const [country, setCountry] = useState('US')
  const [state, setState] = useState('California')
  return (
    <main>
      <Picker label="Country" value={country} options={['US', 'Canada']}
        onChange={value => { setCountry(value); setState('') }} />
      <Picker label="State" value={state} options={country === 'US' ? ['California'] : ['Ontario']}
        onChange={setState} />
      <p>{country} / {state}</p>
    </main>
  )
}
