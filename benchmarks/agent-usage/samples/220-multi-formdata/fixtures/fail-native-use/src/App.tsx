import { useState } from 'react'
export function App() {
  const [values, setValues] = useState<string[]>([])
  const [receipt, setReceipt] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setReceipt(new FormData(e.currentTarget).getAll('language').join(','))
      }}
    >
      <fieldset>
        <legend>Languages</legend>
        {['Spanish', 'English'].map((name, index) => {
          const code = ['es', 'en'][index]
          return (
            <label key={code}>
              <input
                type="checkbox"
                checked={values.includes(code)}
                onChange={(e) =>
                  setValues(
                    e.target.checked
                      ? [...values, code]
                      : values.filter((value) => value !== code),
                  )
                }
              />
              {name}
            </label>
          )
        })}
      </fieldset>
      {values.map((value) => (
        <input key={value} type="hidden" name="language" value={value} />
      ))}
      <button>Submit</button>
      <output>{receipt}</output>
    </form>
  )
}
