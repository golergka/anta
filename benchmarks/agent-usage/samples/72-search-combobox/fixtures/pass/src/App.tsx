import { useState } from 'react'
export function App() {
  const [draft, setDraft] = useState('')
  const [value, setValue] = useState('Website')
  const [open, setOpen] = useState(false)
  const options = ['Website', 'Mobile app', 'Docs'].filter(name => name.toLowerCase().includes(draft.toLowerCase()))
  return <main><h1>Project</h1><input role="combobox" aria-label="Project" aria-expanded={open} aria-controls="projects" value={draft} onChange={e => { setDraft(e.target.value); setOpen(true) }} onKeyDown={e => { if (e.key === 'Escape') setOpen(false); if (e.key === 'Enter' && options.length) { setValue(options[0]); setOpen(false) } }} />{open && <ul id="projects" role="listbox">{options.map(name => <li role="option" aria-selected="false" key={name}>{name}</li>)}</ul>}<p>Selected: {value}</p></main>
}
