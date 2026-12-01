import { useState } from 'react'
import './editor.css'

const initialFiles = ['main.sql', 'schema.yml']

export function App() {
  const [openFiles, setOpenFiles] = useState(initialFiles)
  const [active, setActive] = useState<string | undefined>(initialFiles[0])
  const [split, setSplit] = useState(false)

  function closeFile(file: string) {
    const remaining = openFiles.filter(name => name !== file)
    setOpenFiles(remaining)
    if (active === file) setActive(remaining[remaining.length - 1])
  }

  return (
    <main>
      <header className="file-strip">
        {openFiles.map(file => (
          <div className="file-group" key={file}>
            <button onClick={() => setActive(file)}>{file}</button>
            <button aria-label={`Close ${file}`} onClick={() => closeFile(file)}>×</button>
          </div>
        ))}
        <button onClick={() => setSplit(!split)}>Split editor</button>
      </header>
      <pre>{active ?? 'No file open'}</pre>
      {split && <pre>{active}</pre>}
    </main>
  )
}
