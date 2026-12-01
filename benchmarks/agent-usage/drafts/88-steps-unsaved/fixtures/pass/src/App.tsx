import { useState } from 'react'
import { Button, Steps } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [dirty, setDirty] = useState(false)
  const [current, setCurrent] = useState('setup')
  const [warning, setWarning] = useState('')
  return <main>
    <h1>Release setup</h1>
    <Steps label="Release stages" defaultValue="setup" onStateChange={(event) => { if (dirty) { event.preventDefault(); setWarning('Save changes first') } else { setWarning('') } }} onValueChange={(_, detail) => setCurrent(detail.value ?? '')} options={[
      { value: 'setup', label: 'Setup', state: 'incomplete' },
      { value: 'review', label: 'Review', state: 'incomplete' },
    ]} />
    <p>Current step: <output aria-label="Current step">{current}</output></p>
    <label>Note<textarea onChange={() => setDirty(true)} /></label>
    <Button onClick={() => setDirty(false)}>Save note</Button>
    <p role="status">{warning}</p>
    <p>Note: {dirty ? 'Unsaved' : 'Saved'}</p>
  </main>
}
