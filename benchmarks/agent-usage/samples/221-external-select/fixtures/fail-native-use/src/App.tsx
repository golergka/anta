import { useState } from 'react'
export function App() {
  const [result, setResult] = useState('')
  return (
    <main>
      <form
        id="profile"
        onSubmit={(e) => {
          e.preventDefault()
          setResult(String(new FormData(e.currentTarget).get('country')))
        }}
      >
        <label>
          Country
          <select name="country" defaultValue="us">
            <option value="us">United States</option>
            <option value="ca">Canada</option>
          </select>
        </label>
      </form>
      <button type="submit" form="profile">
        Save
      </button>
      <output>{result}</output>
    </main>
  )
}
