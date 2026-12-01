import { useState } from 'react'
import { Button, Progress } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [progress, setProgress] = useState(25)
  return <main>
    <h1>Upload</h1>
    <Progress label="Upload" value={progress}><span>report.pdf</span><span>{progress}%</span></Progress>
    <Button onClick={() => setProgress(50)}>Advance upload</Button>
  </main>
}
