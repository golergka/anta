import { useState } from 'react'
import { Slider } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [volume, setVolume] = useState(35)
  return (
    <main>
      <h1>Display and sound</h1>
      <Slider
        label="Volume"
        min={0}
        max={100}
        value={volume}
        onValueChange={(_, { value }) => setVolume(value as number)}
      />
      <p>Volume: {volume}</p>
    </main>
  )
}
