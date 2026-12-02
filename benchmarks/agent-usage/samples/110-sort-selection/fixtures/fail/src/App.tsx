import { useState } from 'react'
const initial = [
  ['Northwind', 420],
  ['Alpine', 180],
  ['Contoso', 760],
  ['Fabrikam', 310],
] as const
export function App() {
  const [descending, setDescending] = useState(false)
  const [selected, setSelected] = useState(-1)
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
          {rows.map(([name, amount], index) => (
            <tr key={name} data-invoice={name}>
              <td>
                <button
                  aria-pressed={selected === index}
                  onClick={() => setSelected(index)}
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
