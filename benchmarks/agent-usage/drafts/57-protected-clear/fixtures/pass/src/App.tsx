import { useState } from 'react'
import { Checkbox, Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [draft, setDraft] = useState('Draft memo')
  const [protect, setProtect] = useState(true)
  return <main><h1>Draft</h1>
    <Checkbox checked={protect} onStateChange={(_, { next }) => setProtect(next === true)}>Protect draft</Checkbox>
    <Input label="Draft text" value={draft} clearable onClearClick={event => { if (protect) event.preventDefault() }} onValueChange={(_, { value }) => setDraft(value)} />
    <output>{draft}</output>
  </main>
}
