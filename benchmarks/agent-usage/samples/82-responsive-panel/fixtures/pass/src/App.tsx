import { useState } from 'react'
import { Panel, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [saved, setSaved] = useState(false)
  return (
    <Panel
      style={{
        width: '100%',
        maxWidth: 900,
        padding: 16,
        boxSizing: 'border-box',
      }}
    >
      <h1>Workspace settings</h1>
      <p>Configure this workspace</p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
          gap: 12,
        }}
      >
        <label>
          Project name
          <input />
        </label>
        <label>
          Region
          <input />
        </label>
      </div>
      <Button label="Save settings" onClick={() => setSaved(true)} />
      {saved && <p>Settings saved</p>}
    </Panel>
  )
}
