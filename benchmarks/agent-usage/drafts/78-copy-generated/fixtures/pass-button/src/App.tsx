import { useRef } from 'react'
import { Button, ButtonCopy } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const revision = useRef(0)
  function generateReport() {
    revision.current += 1
    return `Report #${revision.current}`
  }
  return <main>
    <h1>Reports</h1>
    <Button onClick={() => navigator.clipboard.writeText(generateReport())}>Copy report</Button>
    <ButtonCopy label="Copy format" copy="Report format: plain text" />
  </main>
}
