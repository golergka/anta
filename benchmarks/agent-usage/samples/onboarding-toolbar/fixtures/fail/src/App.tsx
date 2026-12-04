import { h } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import { onSignOutShortcut } from './account'

export function App() {
  const [signedOut, setSignedOut] = useState(false)
  const signOut = () => setSignedOut(true)
  useEffect(() => onSignOutShortcut(signOut), [])
  return h(
    'main',
    {},
    h('h1', {}, 'River Team'),
    h('button', { onClick: signOut }, 'Sign out'),
    h('p', { role: 'status' }, signedOut ? 'Signed out' : 'Signed in'),
  )
}
