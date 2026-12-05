import '@antadesign/anta/bundle.css'
import { Button } from '@antadesign/anta/bundle'
import { h, render } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import { onSignOutShortcut } from './account'

const details = document.createElement('aside')
document.body.append(details)
try {
  render(h(Button, { label: 'Account details' }), details)
} catch {
  details.textContent = 'Account details unavailable'
}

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
