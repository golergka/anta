import { useState } from 'react'
import { Button, Panel } from '@antadesign/anta'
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
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setSaved(true)
        }}
      >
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
        <Button label="Save settings" type="submit" />
        {saved && <p role="status">Settings saved</p>}
      </form>
    </Panel>
  )
}
