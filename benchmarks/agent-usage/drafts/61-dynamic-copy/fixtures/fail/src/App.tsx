import { useState } from 'react'
import { ButtonCopy } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [report, setReport] = useState('Initial report')
  return <main>
    <h1>Report editor</h1>
    <label>Report<textarea value={report} onChange={event => setReport(event.target.value)} /></label>
    <ButtonCopy copy="Initial report" label="Copy report" />
    <ButtonCopy copy="Report format: plain text" label="Copy format" />
  </main>
}
