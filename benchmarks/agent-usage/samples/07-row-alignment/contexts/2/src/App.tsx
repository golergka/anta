import './editor.css'

export function App() {
  return (
    <main className="editor">
      <h1>Query editor</h1>
      <section className="file-toolbar" aria-label="Editor toolbar">
        <div className="file-group">
          <span>Start</span>
          <span className="file-mark" aria-hidden="true">SQL</span>
        </div>
      </section>
    </main>
  )
}
