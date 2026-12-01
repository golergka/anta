import { useRef, useState } from 'react'
import { Button, ButtonCopy } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const editor = useRef<HTMLTextAreaElement>(null)
  const [saved, setSaved] = useState('')
  return <main>
    <h1>Report editor</h1>
    <label>Report<textarea ref={editor} defaultValue="Initial report" /></label>
    <Button onClick={() => setSaved(editor.current?.value ?? '')}>Save</Button>
    <output>{saved}</output>
    <ButtonCopy copy={editor.current?.value ?? "Initial report"} label="Copy report" />
    <ButtonCopy copy="Report format: plain text" label="Copy format" />
  </main>
}
