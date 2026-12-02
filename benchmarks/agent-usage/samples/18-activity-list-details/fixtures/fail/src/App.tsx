import { useState } from 'react'
import './activity.css'

const ROW_HEIGHT = 40
const VIEWPORT_HEIGHT = 320

const activities = Array.from({ length: 1000 }, (_, index) => {
  const id = String(index + 1).padStart(4, '0')
  const time = new Date(Date.UTC(2026, 10, 20, 9, index)).toISOString().slice(0, 16)
  return {
    id,
    title: `Activity ${id}`,
    timestamp: `${time.replace('T', ' ')} UTC`,
    message: `Sync completed for workspace ${id}.`,
  }
})

export function App() {
  const [selected, setSelected] = useState<(typeof activities)[number] | null>(null)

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
        >
          <div className="activity-extent" style={{ height: activities.length * ROW_HEIGHT }}>
            {activities.map((activity, index) => (
              <button
                key={activity.id}
                type="button"
                className="activity-row"
                style={{ top: index * ROW_HEIGHT, height: ROW_HEIGHT }}
                aria-pressed={selected?.id === activity.id}
                onClick={() => setSelected(activity)}
              >
                {activity.title}
              </button>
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
