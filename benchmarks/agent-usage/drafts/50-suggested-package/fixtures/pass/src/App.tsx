import { useState } from 'react'
import { InputAutocomplete } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const catalog = ['@antadesign/anta', '@antadesign/plot']
function searchPackages(query: string) {
  if (query.toLowerCase() === 'forms') return ['@antadesign/anta']
  return catalog.filter(name => name.includes(query.toLowerCase()))
}

export function App() {
  const [name, setName] = useState('')
  return <main><h1>Install package</h1>
    <InputAutocomplete label="Package" suggestions={searchPackages(name)} filter={false} value={name} onValueChange={setName} />
    <output>{name}</output>
  </main>
}
