import { useState } from 'react'
import { Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export default function App() {
  const [name, setName] = useState('')
  return <>
    <Input label="Name" value={name}
      onValueChange={(_event, { value }) => setName(value)} />
    <p>Hello, {name || 'guest'}!</p>
  </>
}
