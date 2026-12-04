import { useState } from 'react'
import { Button, Select, Slider } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const presets = [
  { label: 'Starter', value: 20 },
  { label: 'Standard', value: 50 },
  { label: 'Plus', value: 80 },
]

export function App() {
  const [limit, setLimit] = useState(20)

  return (
    <main>
      <Select
        label="Budget preset"
        options={presets}
        value={limit}
        onValueChange={(value) => setLimit(value ?? 20)}
      />
      <Slider
        label="Budget limit"
        min={0}
        max={100}
        step={5}
        value={limit}
        onValueChange={(_, { value }) => setLimit(value)}
      />
      <p>{`Limit: ${limit}`}</p>
      <Button label="Reset budget" onClick={() => setLimit(20)} />
    </main>
  )
}
