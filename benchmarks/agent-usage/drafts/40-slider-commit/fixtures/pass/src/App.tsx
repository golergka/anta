import { useState } from 'react'
import { Slider } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [volume, setVolume] = useState(35)
  const [brightness, setBrightness] = useState(20)
  const [saves, setSaves] = useState(0)
  const [saved, setSaved] = useState<number | null>(null)
  function saveBrightness(value: number) {
    setSaves(count => count + 1)
    setSaved(value)
  }
  return <main>
    <h1>Display and sound</h1>
    <Slider label="Volume" min={0} max={100} value={volume} onValueChange={(_, { value }) => setVolume(value as number)} />
    <p>Volume: {volume}</p>
    <Slider label="Brightness" min={0} max={100} value={brightness} onValueChange={(_, { value }) => setBrightness(value as number)} onValueCommit={(_, { value }) => saveBrightness(value as number)} />
    <p>Brightness: <output aria-label="Brightness preview">{brightness}</output></p>
    <p>Saves: <output aria-label="Brightness saves">{saves}</output></p>
    <p>Saved brightness: <output aria-label="Saved brightness">{saved ?? 'none'}</output></p>
  </main>
}
