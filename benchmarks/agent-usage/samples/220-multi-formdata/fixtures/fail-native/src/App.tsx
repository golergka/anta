import { useRef, useState } from 'react'

export function App() {
  const [receipt, setReceipt] = useState('')
  const languageSelectionOrder = useRef<string[]>([])

  function recordLanguageSelection(
    event: React.ChangeEvent<HTMLSelectElement>,
  ) {
    const selectedCodes = Array.from(
      event.currentTarget.selectedOptions,
      (option) => option.value,
    )
    languageSelectionOrder.current = [
      ...languageSelectionOrder.current.filter((code) =>
        selectedCodes.includes(code),
      ),
      ...selectedCodes.filter(
        (code) => !languageSelectionOrder.current.includes(code),
      ),
    ]
  }

  return (
    <main>
      <h1>Profile</h1>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const name = data.get('displayName')
          const submittedLanguages = new Set(
            data.getAll('languages').map(String),
          )
          const languages = languageSelectionOrder.current.filter((code) =>
            submittedLanguages.has(code),
          )
          setReceipt(`Name: ${name} Languages: ${languages.join(', ')}`)
        }}
      >
        <label>
          Display name <input name="displayName" defaultValue="Taylor" />
        </label>
        <label>
          Languages
          <select name="languages" multiple onChange={recordLanguageSelection}>
            <option value="en">English</option>
            <option value="es">Spanish</option>
          </select>
        </label>
        <button type="submit">Submit</button>
      </form>
      <output>{receipt}</output>
    </main>
  )
}
