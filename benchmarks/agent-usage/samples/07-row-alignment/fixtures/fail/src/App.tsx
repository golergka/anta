export function App() {
  return (
    <main style={{ paddingInline: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {['main.sql', 'schema.yml'].map((file) => (
          <span key={file}>{file}</span>
        ))}
        <span style={{ flex: 1 }} />
        <button>Split editor</button>
      </div>
    </main>
  )
}
