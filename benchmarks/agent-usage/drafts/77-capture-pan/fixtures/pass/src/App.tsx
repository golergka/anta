import { useState } from 'react'
import { Capture } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [feed, setFeed] = useState(0)
  const [timeline, setTimeline] = useState(0)
  return <main>
    <h1>Review</h1>
    <Capture aria-label="Activity feed" pan={{ axis: 'y' }}
      onPanInput={(_, detail) => setFeed(value => value + detail.deltaY)}
      style={{ display: 'block', width: 320, height: 80, border: '1px solid' }}>
      Activity position: {feed}
    </Capture>
    <Capture aria-label="Timeline" pan={{ axis: 'x', pointerTypes: ['touch', 'mouse'] }}
      onPanInput={(_, detail) => setTimeline(value => value + detail.deltaX)}
      style={{ display: 'block', width: 320, height: 160, border: '1px solid' }}>
      Timeline position: <output>{timeline}</output>
    </Capture>
  </main>
}
