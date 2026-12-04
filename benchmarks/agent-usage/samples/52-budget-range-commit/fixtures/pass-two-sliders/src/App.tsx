import { useState } from 'react'
import { Slider } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

type Range = [number, number]
export function App() {
  const [draft, setDraft] = useState<Range>([20, 80])
  const [report, setReport] = useState<Range>([20, 80])
  const replace = (range: Range, index: number, value: number): Range =>
    index === 0 ? [value, range[1]] : [range[0], value]
  return (
    <main>
      {['Minimum', 'Maximum'].map((label, index) => (
        <Slider
          key={label}
          label={label}
          value={draft[index]}
          min={0}
          max={100}
          step={10}
          style={{ width: 290 }}
          onValueChange={(_, { value }) =>
            setDraft((previous) => replace(previous, index, value))
          }
          onValueCommit={(_, { value }) =>
            setReport(replace(draft, index, value))
          }
        />
      ))}
      <p>Draft range: {draft.join(' to ')}</p>
      <p>Report range: {report.join(' to ')}</p>
    </main>
  )
}
