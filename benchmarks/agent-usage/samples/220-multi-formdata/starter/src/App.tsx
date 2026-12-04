import { useState } from 'react'

export function App() {
  const [receipt, setReceipt] = useState('')

  return (
    <main>
      <h1>Profile</h1>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const name = data.get('displayName')
          setReceipt(`Name: ${name}`)
        }}
      >
        <label>
          Display name <input name="displayName" defaultValue="Taylor" />
        </label>
        <button type="submit">Submit</button>
      </form>
      <output>{receipt}</output>
    </main>
  )
}
