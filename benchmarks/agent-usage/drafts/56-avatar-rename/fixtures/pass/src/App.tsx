import { useState } from 'react'
import { Avatar, Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
const person = { id: 'user42', name: 'Ada Stone' }
export function App() {
  const [name, setName] = useState(person.name)
  return <main><h1>Profile</h1>
    <Avatar seed={person.id} name={name} />
    <h2>{name}</h2>
    <Input label="Display name" value={name} onValueChange={(_, { value }) => setName(value)} />
  </main>
}
