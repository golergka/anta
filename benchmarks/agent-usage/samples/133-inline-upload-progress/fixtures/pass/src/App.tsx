import { useState } from 'react'
export function App() {
  const [c, setC] = useState(false)
  return (
    <main>
      <p>release.zip</p>
      {c ? (
        <p>Upload canceled</p>
      ) : (
        <>
          <progress value={65} max={100} aria-label="Uploading release.zip" />
          <p>Uploading release.zip</p>
          <button onClick={() => setC(true)}>Cancel upload</button>
        </>
      )}
    </main>
  )
}
