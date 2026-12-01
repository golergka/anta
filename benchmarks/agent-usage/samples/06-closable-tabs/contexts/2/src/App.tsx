import { useState } from 'react'
import './editor.css'

const contents = {
  'main.sql': 'SELECT 1;',
  'schema.yml': 'version: 1',
}

type Filename = keyof typeof contents

export function App() {
  const [files, setFiles] = useState<Filename[]>(['main.sql', 'schema.yml'])
  const [active, setActive] = useState<Filename | undefined>('main.sql')

  function openFile(file: Filename) {
    setFiles(current => current.includes(file) ? current : [...current, file])
    setActive(file)
  }

  function closeFile(file: Filename) {
    const remaining = files.filter(name => name !== file)
    setFiles(remaining)
    if (active === file) setActive(remaining[remaining.length - 1])
  }

  return (
    <div className="editor">
      <aside aria-label="Files">
        <h2>Files</h2>
        <ul>
          {(Object.keys(contents) as Filename[]).map(file => (
            <li key={file}><button onClick={() => openFile(file)}>Open {file}</button></li>
          ))}
        </ul>
      </aside>
      <main><pre>{active && contents[active]}</pre></main>
    </div>
  )
}
