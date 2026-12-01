import { useState } from 'react'
import { Button, Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [receipt, setReceipt] = useState('')
  return <main>
    <h1>Profile</h1>
    <form id="profile" onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      setReceipt(String(data.get('name') ?? ''))
    }}>
      <Input label="Name" name="name" defaultValue="Avery" />
    </form>
    <aside aria-label="Profile actions">
      <Button type="submit" form="profile">Save</Button>
    </aside>
    <output aria-label="Receipt">{receipt}</output>
  </main>
}
