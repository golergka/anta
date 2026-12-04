export function App() {
  return (
    <main style={{ width: 480 }}>
      <div>
        <h1>Workspace settings</h1>
        <p>Configure this workspace</p>
        <div style={{ display: 'flex', width: 700 }}>
          <label>
            Project name
            <input />
          </label>
          <label>
            Region
            <input />
          </label>
        </div>
        <button>Save settings</button>
        <p>Settings saved</p>
      </div>
    </main>
  )
}
