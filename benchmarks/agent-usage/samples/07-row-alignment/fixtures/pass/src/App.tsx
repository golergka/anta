export function App() {
  return (
    <main style={{ paddingInline: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {['main.sql', 'schema.yml'].map((file) => (
          <span key={file}>{file}</span>
        ))}
        <button style={{ marginInlineStart: 'auto' }}>Split editor</button>
      </div>
      <p>main.sql</p>
    </main>
  )
}
