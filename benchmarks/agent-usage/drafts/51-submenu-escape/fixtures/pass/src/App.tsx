import { useLayoutEffect, useRef, useState } from 'react'

export function App() {
  const [destination, setDestination] = useState('Inbox')
  const [menu, setMenu] = useState<'closed' | 'actions' | 'folders'>('closed')
  const trigger = useRef<HTMLButtonElement>(null)
  const move = useRef<HTMLButtonElement>(null)
  const firstFolder = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    const target = menu === 'folders' ? firstFolder : menu === 'actions' ? move : trigger
    target.current?.focus()
  }, [menu])

  return (
    <main onKeyDown={event => {
      if (event.key !== 'Escape' || menu === 'closed') return
      setMenu(menu === 'folders' ? 'actions' : 'closed')
    }}>
      <p>Destination: {destination}</p>
      <button ref={trigger} type="button" aria-haspopup="menu" aria-expanded={menu !== 'closed'} onClick={() => setMenu('actions')}>Project actions</button>
      {menu !== 'closed' && (
        <div role="menu" aria-label="Project actions">
          <button ref={move} role="menuitem" type="button" aria-haspopup="menu" aria-expanded={menu === 'folders'} onClick={() => setMenu('folders')}>Move to</button>
          {menu === 'folders' && (
            <div role="menu" aria-label="Folders">
              {['Alpha', 'Beta'].map((folder, index) => (
                <button key={folder} ref={index === 0 ? firstFolder : undefined} type="button" role="menuitem" onClick={() => {
                  setDestination(folder)
                  setMenu('closed')
                }}>{folder}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  )
}
