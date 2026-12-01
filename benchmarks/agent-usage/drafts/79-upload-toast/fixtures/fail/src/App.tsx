import { useState } from 'react'
import { Button, Progress, Toaster } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [progress, setProgress] = useState(0)
  return <main>
    <h1>Upload</h1>
    <Progress label="Upload" value={progress} />
    <Button onClick={() => Toaster.manager.add(() => <Progress label="Transfer" value={progress} />, { id: 'upload', duration: Infinity })}>Start upload</Button>
    <Button onClick={() => setProgress(value => Math.min(100, value + 25))}>Advance</Button>
    <Toaster />
  </main>
}
