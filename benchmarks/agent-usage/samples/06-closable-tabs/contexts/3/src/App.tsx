import { useState } from 'react'
import { Tabs } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const files = [
  { value: 'A', label: 'A' },
  { value: 'B', label: 'B' },
]

export function App() {
  const [activeFile, setActiveFile] = useState('A')

  return (
    <main style={{ padding: 16 }}>
      <h1>Query editor</h1>
      <Tabs
        label="Editor files"
        options={files}
        priority="tertiary"
        value={activeFile}
        onStateChange={(_, { next }) => setActiveFile(next ?? activeFile)}
      />
      <p>{activeFile}</p>
    </main>
  )
}
