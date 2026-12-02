import { useState } from 'react'
import { Slider } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [value, setValue] = useState(40)
  return (
    <main>
      <Slider
        label="Volume"
        min={0}
        max={100}
        step={10}
        value={value}
        onValueChange={(_, attrs) => setValue(attrs.value)}
      />
      <p role="status">Volume: {value}</p>
    </main>
  )
}
