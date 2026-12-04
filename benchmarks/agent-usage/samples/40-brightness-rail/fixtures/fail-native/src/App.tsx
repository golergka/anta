import { useState } from 'react'
export function App() {
  const [brightness, setBrightness] = useState(20)
  return (
    <main>
      <label>
        Volume
        <input type="range" defaultValue={35} />
      </label>
      <label>
        Brightness
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={brightness}
          onChange={(e) => setBrightness(Number(e.target.value))}
        />
      </label>
      <p>Brightness: {brightness}</p>
    </main>
  )
}
