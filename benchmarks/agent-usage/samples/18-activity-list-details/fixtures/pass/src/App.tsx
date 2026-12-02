import { Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
import { useState } from 'react'
import './activity.css'

const ROW_HEIGHT = 40
const VIEWPORT_HEIGHT = 320
const OVERSCAN = 3

const activities = Array.from({ length: 1000 }, (_, index) => {
  const id = String(index + 1).padStart(4, '0')
  const time = new Date(Date.UTC(2026, 10, 20, 9, index))
    .toISOString()
    .slice(0, 16)
  return {
    id,
    title: `Activity ${id}`,
    timestamp: `${time.replace('T', ' ')} UTC`,
    message: `Sync completed for workspace ${id}.`,
  }
})

export function App() {
  const [selected, setSelected] = useState<(typeof activities)[number] | null>(
    null,
  )
  const [scrollTop, setScrollTop] = useState(0)
  const first = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN)
  const last = Math.ceil((scrollTop + VIEWPORT_HEIGHT) / ROW_HEIGHT) + OVERSCAN

  return (
    <main className="activity">
      <h1>Workspace activity</h1>
      <div className="activity-grid">
        <div
          className="activity-scroll"
          role="region"
          aria-label="Activity history"
          tabIndex={0}
          style={{ height: VIEWPORT_HEIGHT }}
          onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        >
          <div
            className="activity-extent"
            style={{ height: activities.length * ROW_HEIGHT }}
          >
            {activities.slice(first, last).map((activity, index) => (
              <Button
                key={activity.id}
                className="activity-row"
                style={{
                  top: (first + index) * ROW_HEIGHT,
                  height: ROW_HEIGHT,
                }}
                label={activity.title}
                selected={selected?.id === activity.id}
                onClick={() => setSelected(activity)}
              />
            ))}
          </div>
        </div>
        <section aria-label="Activity details">
          {selected && (
            <>
              <h2>Activity details</h2>
              <p>{selected.timestamp}</p>
              <p>{selected.message}</p>
            </>
          )}
        </section>
      </div>
    </main>
  )
}
