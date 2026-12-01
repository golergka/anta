import { useState } from 'react'
import { Button, Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const limits = [0, 20, 50, 75, 100].map(value => ({ value, label: String(value) }))

export function App() {
  const [limit, setLimit] = useState<number | null>(20)
  return (
    <main style={{ maxWidth: 440, margin: '24px auto', paddingInline: 16 }}>
      <Select label="Budget limit" options={limits} value={limit} onValueChange={setLimit} />
      <p>{`Limit: ${limit}`}</p>
      <Button label="Reset budget" onClick={() => setLimit(20)} />
    </main>
  )
}
