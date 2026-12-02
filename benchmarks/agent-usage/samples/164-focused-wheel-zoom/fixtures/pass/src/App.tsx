import { useState } from 'react'
export function App() {
  const [z, setZ] = useState(100)
  return (
    <main style={{ height: 200, overflow: 'auto' }}>
      <div
        tabIndex={0}
        role="img"
        aria-label="Chart preview"
        onWheel={(e) => {
          if (document.activeElement === e.currentTarget) {
            e.preventDefault()
            setZ((v) =>
              Math.max(50, Math.min(200, v + (e.deltaY < 0 ? 10 : -10))),
            )
          }
        }}
        style={{ height: 100 }}
      >
        Zoom {z}%
      </div>
      <div style={{ height: 600 }}>Report text</div>
    </main>
  )
}
