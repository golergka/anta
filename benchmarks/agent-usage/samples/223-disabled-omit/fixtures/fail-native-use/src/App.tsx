import { useState } from 'react'
export function App() {
  const [result, setResult] = useState('')
  return (
    <main>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const d = new FormData(e.currentTarget)
          setResult(`country=${d.get('country')}`)
        }}
      >
        <label>
          Country
          <select name="country" defaultValue="ca">
            <option value="ca">Canada</option>
          </select>
        </label>
        <label>
          Region
          <select name="region" defaultValue="west" disabled>
            <option value="west">West</option>
          </select>
        </label>
        <button>Submit</button>
      </form>
      <output>{result}</output>
    </main>
  )
}
