import { useState } from 'react'
import { Tabs } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [files, setFiles] = useState(['main.sql', 'schema.yml'])
  const [active, setActive] = useState('main.sql')
  function close(file: string) {
    const next = files.filter((item) => item !== file)
    setFiles(next)
    if (next.length) setActive(next[0])
  }
  return (
    <main>
      <div
        onKeyDownCapture={(event) => {
          if (event.key.startsWith('Arrow')) event.stopPropagation()
        }}
      >
        <Tabs
          label="Editor files"
          value={active}
          options={files.map((file) => ({ value: file, label: file }))}
          onStateChange={(_, { next }) => next && setActive(next)}
        />
      </div>
      {files.map((file) => (
        <button
          key={file}
          aria-label={`Close ${file}`}
          onClick={() => close(file)}
        >
          ×
        </button>
      ))}
      <p role="tabpanel">
        {active === 'main.sql' ? 'SELECT 1;' : 'version: 1'}
      </p>
    </main>
  )
}
