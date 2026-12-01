import { useState } from 'react'
import { Input, Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [text, setText] = useState('')
  const [choice, setChoice] = useState<string | null>('A')

  return (
    <main>
      <Input label="Text" value={text} onInput={event => setText(event.currentTarget.value)} />
      <Select label="Choice" options={['A', 'B']} value={choice} onValueChange={setChoice} />
      <p>Text: {text}</p>
      <p>Choice: {choice}</p>
    </main>
  )
}
