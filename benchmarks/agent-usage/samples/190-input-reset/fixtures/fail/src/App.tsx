import { useState } from 'react'
import { Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [name, setName] = useState('Ada')
  const [preview, setPreview] = useState('Ada')
  return (
    <main>
      <form
        onReset={(event) => {
          event.preventDefault()
          setName('Ada')
        }}
      >
        <Input
          label="Name"
          value={name}
          onValueChange={(_event, { value }) => {
            setName(value)
            setPreview(value)
          }}
        />
        <button type="reset">Reset</button>
      </form>
      <p>Preview: {preview}</p>
    </main>
  )
}
