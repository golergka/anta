import { useRef, useState } from 'react'
import { Button, ButtonCopy } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const editor = useRef<HTMLTextAreaElement>(null)
  const [saved, setSaved] = useState('')
  const [report, setReport] = useState('Initial report')
  return <main>
    <h1>Report editor</h1>
    <label>Report<textarea ref={editor} value={report} onChange={event => setReport(event.target.value)} /></label>
    <Button onClick={() => setSaved(editor.current?.value ?? '')}>Save</Button>
    <output>{saved}</output>
    <ButtonCopy copy={report} label="Copy report" />
    <ButtonCopy copy="Report format: plain text" label="Copy format" />
  </main>
}
