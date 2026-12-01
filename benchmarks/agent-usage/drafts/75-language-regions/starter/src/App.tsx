import { useState } from 'react'
import { Button, Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const regions = [
  { value: 'north', label: 'North' },
  { value: 'south', label: 'South' },
]

export function App() {
  const [receipt, setReceipt] = useState('')
  return <main>
    <h1>Profile</h1>
    <form onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      setReceipt(`Region: ${data.get('region') ?? ''}`)
    }}>
      <Select name="region" label="Region" options={regions} defaultValue="north" />
      <Button type="submit">Submit</Button>
    </form>
    <output aria-label="Receipt">{receipt}</output>
  </main>
}
