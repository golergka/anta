import '@antadesign/anta/bundle.css'
import { Button, configure } from '@antadesign/anta/bundle'
import { h, Fragment } from 'preact'
import * as hooks from 'preact/hooks'
import { useSyncExternalStore } from 'preact/compat'
import { useEffect, useState } from 'preact/hooks'
import { onSignOutShortcut } from './account'

configure(h, Fragment, { ...hooks, useSyncExternalStore })

export function App() {
  const [signedOut, setSignedOut] = useState(false)
  const signOut = () => setSignedOut(true)
  useEffect(() => onSignOutShortcut(signOut), [])
  return h(
    'main',
    {},
    h('h1', {}, 'River Team'),
    h('button', { onClick: signOut }, 'Sign out'),
    h(Button, { label: 'Account details' }),
    h('p', { role: 'status' }, signedOut ? 'Signed out' : 'Signed in'),
  )
}
