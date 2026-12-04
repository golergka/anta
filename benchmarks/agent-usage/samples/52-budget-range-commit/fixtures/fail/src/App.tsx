import { useState } from 'react'
import { Slider } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
type Range = [number, number]
export function App() {
  const [draft, setDraft] = useState<Range>([20, 80])
  const [report, setReport] = useState<Range>([20, 80])
  return (
    <main>
      <Slider
        label="Budget"
        value={draft}
        min={0}
        max={100}
        step={10}
        style={{ width: 320 }}
        onValueChange={(_, { value }) => {
          setDraft(value)
          setReport(value)
        }}
        onValueCommit={(_, { value }) => setReport(value)}
      />
      <p>Draft range: {draft.join(' to ')}</p>
      <p>Report range: {report.join(' to ')}</p>
    </main>
  )
}
