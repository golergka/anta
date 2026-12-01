import { useState } from 'react'
import { Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [result, setResult] = useState('')
  return <main>
    <h1>Document editor</h1>
    <form onSubmit={event => {
      event.preventDefault()
      const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
      setResult(submitter?.value ?? '')
    }}>
      <label>Title <input name="title" required defaultValue="Draft" /></label>
      <button type="submit" name="action" value="save">Save</button>
      <Button type="reset">Reset</Button>
    </form>
    <p>Last action: <output>{result}</output></p>
  </main>
}
