import { useState } from 'react'

export function App() {
  const [receipt, setReceipt] = useState('')

  return (
    <main>
      <h1>Profile</h1>
      <nav aria-label="Profile toolbar">
        <a href="#profile">Profile</a>
      </nav>
      <form
        id="profile"
        onSubmit={(event) => {
          event.preventDefault()
          const submitted = new FormData(event.currentTarget)
          setReceipt(JSON.stringify(Object.fromEntries(submitted)))
        }}
      >
        <label>
          Display name <input name="displayName" defaultValue="Taylor" />
        </label>
      </form>
      <output>{receipt}</output>
    </main>
  )
}
