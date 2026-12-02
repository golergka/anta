import { useState } from 'react'
const initial = [
  ['Northwind', 420],
  ['Alpine', 180],
  ['Contoso', 760],
  ['Fabrikam', 310],
] as const
export function App() {
  const [descending, setDescending] = useState(false)
  const [selected, setSelected] = useState('')
  const rows = [...initial].sort((a, b) =>
    descending ? b[1] - a[1] : a[1] - b[1],
  )
  return (
    <main>
      <h1>Invoices</h1>
      <button onClick={() => setDescending((value) => !value)}>
        Sort by amount
      </button>
      <table>
        <tbody>
          {rows.map(([name, amount]) => (
            <tr key={name} data-invoice={name}>
              <td>
                <button
                  aria-pressed={selected === name}
                  onClick={() => setSelected(name)}
                >
                  {name}
                </button>
              </td>
              <td>${amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}
