import { useRef, useState } from 'react'
import { ButtonCopy } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [report, setReport] = useState('')
  const revision = useRef(0)
  function generateReport() {
    revision.current += 1
    return `Report #${revision.current}`
  }
  return <main>
    <h1>Reports</h1>
    <ButtonCopy label="Copy report" copy={report} onCopyRequest={() => setReport(generateReport())} />
    <ButtonCopy label="Copy format" copy="Report format: plain text" />
  </main>
}
