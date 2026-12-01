import { useState } from 'react'
import { Capture } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [drags, setDrags] = useState(0)
  const [offset, setOffset] = useState(0)
  return <main>
    <h1>Timeline</h1>
    <Capture aria-label="Timeline canvas" wheelCapture wheelActivation="hover" pointerCapture={{ pointerTypes: ['mouse'], threshold: 3 }}
      onWheelInput={(_, detail) => setOffset(value => value + Math.sign(detail.wheelEvent.deltaY))}
      onPointerInput={(_, detail) => { if (detail.phase === 'end') setDrags(value => value + 1) }}
      style={{ display: 'block', width: 320, height: 160, border: '1px solid' }}>
      Drag to select a region.
    </Capture>
    <p>Selections: <output aria-label="Selections">{drags}</output></p>
    <p>Timeline offset: <output aria-label="Timeline offset">{offset}</output></p>
  </main>
}
