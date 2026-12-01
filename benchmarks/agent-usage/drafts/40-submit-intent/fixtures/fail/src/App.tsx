import { useState } from 'react'
import { Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [result, setResult] = useState('')
  return <main>
    <h1>Document editor</h1>
    <form onSubmit={event => {
      event.preventDefault()
    }}>
      <label>Title <input name="title" required defaultValue="Draft" /></label>
      <Button type="submit" onClick={event => {
        if (event.currentTarget.form?.checkValidity()) setResult('save')
      }}>Save</Button>
      <Button type="submit" onClick={event => {
        if (event.currentTarget.form?.checkValidity()) setResult('close')
      }}>Save and close</Button>
      <Button type="reset">Reset</Button>
    </form>
    <p>Last action: <output>{result}</output></p>
  </main>
}
