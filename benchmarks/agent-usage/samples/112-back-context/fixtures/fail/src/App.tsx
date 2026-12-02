import { useState } from 'react'
export function App() {
  const [detail, setDetail] = useState(false)
  const [selected, setSelected] = useState('')
  const open = (name: string) => {
    setSelected(name)
    history.pushState({}, '', '#activity')
    setDetail(true)
  }
  return (
    <main>
      <h1>{detail ? 'Activity detail' : 'Activity page 1'}</h1>
      {detail ? (
        <section>
          <h2>{selected}</h2>
        </section>
      ) : (
        <div data-activity-list style={{ maxHeight: 100, overflow: 'auto' }}>
          {['Deploy started', 'Deploy finished', 'Deploy verified'].map(
            (name) => (
              <button key={name} onClick={() => open(name)}>
                {name}
              </button>
            ),
          )}
        </div>
      )}
    </main>
  )
}
