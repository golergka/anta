import { useState } from 'react'
import { Button, Progress, Toaster } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [progress, setProgress] = useState(0)
  function advance() {
    const next = Math.min(100, progress + 25)
    setProgress(next)
    Toaster.manager.update('upload', () => <Progress label="Transfer" value={next} />)
  }
  return <main>
    <h1>Upload</h1>
    <Progress label="Upload" value={progress} />
    <Button onClick={() => Toaster.manager.add(() => <Progress label="Transfer" value={progress} />, { id: 'upload', duration: Infinity })}>Start upload</Button>
    <Button onClick={advance}>Advance</Button>
    <Toaster />
  </main>
}
