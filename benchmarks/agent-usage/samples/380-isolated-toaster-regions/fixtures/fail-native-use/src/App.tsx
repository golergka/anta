import { useState } from 'react'
export function App() {
  const [saved, setSaved] = useState(false)
  return (
    <main>
      <section aria-label="Activity">
        <div role="status">Activity synced</div>
      </section>
      <section aria-label="Settings">
        <button onClick={() => setSaved(true)}>Save settings</button>
        <div role="status">
          {saved && (
            <>
              <span>Settings saved</span>
              <button onClick={() => setSaved(false)}>Dismiss</button>
            </>
          )}
        </div>
      </section>
    </main>
  )
}
