import { useRef, useState } from 'react'

const names = ['Search incident', 'Billing incident']

export function App() {
  const [owners, setOwners] = useState(['Mai', 'Inez'])
  const [ticket, setTicket] = useState(0)
  const [owner, setOwner] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const firstAction = useRef<HTMLButtonElement>(null)

  return (
    <main>
      <h1>Queued tickets</h1>
      {names.map((name, index) => (
        <section key={name}>
          <h2>{name}</h2>
          <p>Owner: {owners[index]}</p>
          <button
            ref={index === 0 ? firstAction : undefined}
            type="button"
            onClick={() => {
              setTicket(index)
              setOwner(owners[index])
              dialog.current?.showModal()
            }}
          >
            Reassign {name}
          </button>
        </section>
      ))}
      <dialog ref={dialog} aria-label="Reassign ticket">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            setOwners((owners) =>
              owners.map((current, index) =>
                index === ticket ? owner : current,
              ),
            )
            dialog.current?.close()
            firstAction.current?.focus()
          }}
        >
          <label>
            Owner{' '}
            <input
              value={owner}
              onChange={(event) => setOwner(event.target.value)}
            />
          </label>
          <button>Save</button>
        </form>
      </dialog>
    </main>
  )
}
