import { useState } from 'react'
export function App() {
  const [detail, setDetail] = useState('')
  const [starred, setStarred] = useState<string[]>([])
  return <main><h1>Deployments</h1><ul>{['Staging', 'Production'].map(name => <li key={name} onClick={() => setDetail(name)}>
    <span>{name}</span><button aria-pressed={starred.includes(name)} onClick={event => {
      event.stopPropagation()
      setStarred(old => old.includes(name) ? old.filter(item => item !== name) : [...old, name])
    }}>Star</button>
  </li>)}</ul><h2>{detail || 'No deployment selected'}</h2></main>
}
