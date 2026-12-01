import { useState } from 'react'
import { Button, Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [receipt, setReceipt] = useState('')
  return <main>
    <h1>Profile</h1>
    <form onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      setReceipt(String(data.get('name') ?? ''))
    }}>
      <Input name="name" label="Name" defaultValue="Avery" />
      <Button type="submit">Submit</Button>
    </form>
    <output aria-label="Receipt">{receipt}</output>
  </main>
}
