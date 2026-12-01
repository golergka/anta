import './editor.css'

export function App() {
  return (
    <main className="editor">
      <header className="topbar">
        <strong>Query editor</strong>
        <span className="top-spacer" />
        <span className="environment">Development</span>
      </header>
      <section className="file-toolbar" aria-label="Editor toolbar">
        <div className="file-group">
          <span>Start</span>
          <span className="file-mark" aria-hidden="true">SQL</span>
        </div>
      </section>
    </main>
  )
}
