import { useState } from 'react'
import { Button, Toaster } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

function Notice({ dismiss }) {
  const [rows, setRows] = useState(['Alpha report', 'Beta report'])

  return (
    <div>
      {rows.map((name) => (
        <div key={name}>
          <strong>{name}</strong>
          <Button
            label={`Undo ${name.split(' ')[0]}`}
            onClick={() => {
              if (rows.length === 1) dismiss()
              else setRows(rows.filter((row) => row !== name))
            }}
          />
        </div>
      ))}
    </div>
  )
}

export function App() {
  return (
    <main>
      <Button
        label="Archive selected"
        onClick={() =>
          Toaster.manager.add(
            (id) => <Notice dismiss={() => Toaster.manager.dismiss(id)} />,
            { id: 'records', duration: Infinity },
          )
        }
      />
      <Toaster />
    </main>
  )
}
