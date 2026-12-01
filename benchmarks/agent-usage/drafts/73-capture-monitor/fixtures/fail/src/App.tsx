import { useState } from 'react'
import { Capture } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [feedOffset, setFeedOffset] = useState(0)
  const [eventOffset, setEventOffset] = useState(0)
  const [drags, setDrags] = useState(0)
  const [offset, setOffset] = useState(0)
  return <main>
    <h1>Timeline</h1>
    <Capture aria-label="Activity feed" wheelCapture={{ down: true }} wheelActivation="hover"
      onWheelInput={(_, detail) => setFeedOffset(value => value + detail.wheelEvent.deltaY)}
      style={{ display: 'block', width: 320, height: 80, border: '1px solid' }}>
      Load later activity: {feedOffset}
    </Capture>
    <Capture aria-label="Event stream" wheelCapture={{ down: true }} wheelActivation="hover"
      onWheelInput={(_, detail) => setEventOffset(value => value + detail.wheelEvent.deltaY)}
      style={{ display: 'block', width: 320, height: 80, border: '1px solid' }}>
      Load later events: {eventOffset}
    </Capture>
    <Capture aria-label="Timeline canvas" pointerCapture={{ pointerTypes: ['mouse'], threshold: 3 }}
      wheelCapture={{ down: true }} wheelActivation="hover"
      onWheelInput={(_, detail) => setOffset(value => value + detail.wheelEvent.deltaY)}
      onPointerInput={(_, detail) => { if (detail.phase === 'end') setDrags(value => value + 1) }}
      style={{ display: 'block', width: 320, height: 160, border: '1px solid' }}>
      Drag to select a region.
    </Capture>
    <p>Selections: <output aria-label="Selections">{drags}</output></p>
    <p>Timeline offset: <output aria-label="Timeline offset">{offset}</output></p>
  </main>
}
