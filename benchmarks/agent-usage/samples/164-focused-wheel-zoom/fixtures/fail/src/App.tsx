export function App() {
  return (
    <main style={{ height: 200, overflow: 'auto' }}>
      <div
        tabIndex={0}
        role="img"
        aria-label="Chart preview"
        style={{ height: 100 }}
      >
        Zoom 100%
      </div>
      <div style={{ height: 600 }}>Report text</div>
    </main>
  )
}
