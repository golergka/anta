import { useState } from 'react'

const contents = {
  'main.sql': 'SELECT 1;',
  'schema.yml': 'version: 1',
}

type Filename = keyof typeof contents

function useOpenFiles() {
  const [files, setFiles] = useState<Filename[]>(['main.sql', 'schema.yml'])
  const [active, selectFile] = useState<Filename | undefined>('main.sql')

  function closeFile(file: Filename) {
    const remaining = files.filter(name => name !== file)
    setFiles(remaining)
    if (active === file) selectFile(remaining[remaining.length - 1])
  }

  return { files, active, selectFile, closeFile }
}

export function App() {
  const { active } = useOpenFiles()
  return <main><pre>{active && contents[active]}</pre></main>
}
