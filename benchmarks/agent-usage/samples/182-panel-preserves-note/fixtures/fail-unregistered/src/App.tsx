import { useState } from 'react'
import { Button, Input, Panel } from '@antadesign/anta'

export function App() {
  const [note, setNote] = useState('')
  const [maximized, setMaximized] = useState(false)

  return (
    <main className="workspace-shell">
      <header className="workspace-header">
        <div>
          <p className="eyebrow">Workspace</p>
          <h1>Project notes</h1>
        </div>
        <span className="workspace-status">
          <span className="status-dot" /> Ready
        </span>
      </header>

      <section className="workspace-content" aria-label="Workspace canvas">
        <div className="workspace-placeholder">
          <div className="placeholder-grid" aria-hidden="true" />
          <p>Workspace canvas</p>
          <span>Your panel lives here.</span>
        </div>

        <Panel
          maximized={maximized}
          onStateChange={(_, detail) => setMaximized(detail.next)}
          className="notes-panel"
        >
          <div className="panel-surface">
            <div className="panel-topline">
              <div>
                <p className="panel-kicker">Workspace tool</p>
                <h2>Workspace note</h2>
              </div>
              <span className="panel-index">01</span>
            </div>

            <div className="panel-body">
              <Input
                label="Workspace note"
                placeholder="Write a note for this workspace…"
                multiline
                rows={7}
                value={note}
                onInput={(event: React.FormEvent<HTMLElement>) =>
                  setNote((event.target as HTMLInputElement).value)
                }
                className="note-input"
              />
              <p className="note-helper">
                Your note stays with the panel when you change views.
              </p>
            </div>

            <div className="panel-footer">
              <span className="save-state">
                <span className="status-dot" /> Saved locally
              </span>
              {maximized ? (
                <Button
                  label="Restore panel"
                  priority="primary"
                  onClick={() => setMaximized(false)}
                />
              ) : (
                <Button
                  label="Maximize panel"
                  priority="primary"
                  onClick={() => setMaximized(true)}
                />
              )}
            </div>
          </div>
        </Panel>
      </section>
    </main>
  )
}
