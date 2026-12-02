import { useState } from 'react'

const available = ['Owner', 'Stage'] as const
const task = { Task: 'Send report', Owner: 'Maya', Stage: 'Review' }

export function App() {
  const [visible, setVisible] = useState({ Owner: true, Stage: true })
  const [pending, setPending] = useState(visible)
  const [isOpen, setOpen] = useState(false)
  const shown = isOpen ? pending : visible
  const headers = ['Task' as const, ...available.filter((name) => shown[name])]

  return (
    <main>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => {
          setPending(visible)
          setOpen(!isOpen)
        }}
      >
        Columns
      </button>
      {isOpen && (
        <fieldset>
          <legend>Choose columns</legend>
          {available.map((name) => (
            <label key={name}>
              <input
                type="checkbox"
                checked={pending[name]}
                onChange={(event) =>
                  setPending({ ...pending, [name]: event.target.checked })
                }
              />
              {name}
            </label>
          ))}
          <button
            type="button"
            onClick={() => {
              setVisible(pending)
              setOpen(false)
            }}
          >
            Apply
          </button>
          <button type="button" onClick={() => setOpen(false)}>
            Cancel
          </button>
        </fieldset>
      )}
      <table>
        <thead>
          <tr>
            {headers.map((name) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {headers.map((name) => (
              <td key={name}>{task[name]}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </main>
  )
}
