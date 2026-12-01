import { useState } from 'react'
import { Capture } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [drags, setDrags] = useState(0)
  const [offset, setOffset] = useState(0)
  return <main>
    <h1>Timeline</h1>
    <Capture aria-label="Timeline canvas" pointerCapture={{ pointerTypes: ['mouse'], threshold: 3 }}
      wheelCapture={{ down: true }}
      onPointerInput={(_, detail) => { if (detail.phase === 'end') setDrags(value => value + 1) }}
      onWheelInput={(_, detail) => { setOffset(value => value + detail.wheelEvent.deltaY) }}
      style={{ display: 'block', width: 320, height: 160, border: '1px solid' }}>
      Drag to select a region.
    </Capture>
    <p>Selections: <output aria-label="Selections">{drags}</output></p>
    <p>Timeline offset: <output aria-label="Timeline offset">{offset}</output></p>
  </main>
}
