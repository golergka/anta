import { useEffect, useRef, useState } from 'react'
import { Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [result, setResult] = useState('')
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => {
    const node = form.current!
    function handleSubmit(event: Event) {
      const detail = (event as CustomEvent).detail
      setResult(detail.submitter.attrs.value)
    }
    node.addEventListener('submitdetailed', handleSubmit)
    return () => node.removeEventListener('submitdetailed', handleSubmit)
  }, [])
  return <main>
    <h1>Document editor</h1>
    <form ref={form} onSubmit={event => event.preventDefault()}>
      <label>Title <input name="title" required defaultValue="Draft" /></label>
      <Button type="submit" name="action" value="save">Save</Button>
      <Button type="submit" name="action" value="close">Save and close</Button>
      <Button type="reset">Reset</Button>
    </form>
    <p>Last action: <output>{result}</output></p>
  </main>
}
