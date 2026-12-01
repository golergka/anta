import { useState } from 'react'
import { Input, Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [text, setText] = useState('')
  const [choice, setChoice] = useState<string | null>('A')

  return (
    <main>
      <Input label="Text" value={String(text)} onValueChange={setText} />
      <Select label="Choice" options={['A', 'B']} value={choice} onValueChange={setChoice} />
      <p>Text: {String(text)}</p>
      <p>Choice: {choice}</p>
    </main>
  )
}
