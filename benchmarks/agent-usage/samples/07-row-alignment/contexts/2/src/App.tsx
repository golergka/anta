import { useState } from 'react'
import './editor.css'

const openFiles = ['main.sql', 'schema.yml']

export function App() {
  const [active, setActive] = useState(openFiles[0])
  const [split, setSplit] = useState(false)

  return (
    <main>
      <header className="file-strip">
        {openFiles.map(file => (
          <button key={file} onClick={() => setActive(file)}>{file}</button>
        ))}
        <button onClick={() => setSplit(!split)}>Split editor</button>
      </header>
      <pre>{active}</pre>
      {split && <pre>{active}</pre>}
    </main>
  )
}
