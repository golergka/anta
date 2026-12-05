'use client'

import * as React from 'react'
import { Button, configure } from '@antadesign/anta/bundle'
import { useState } from 'react'

const factory = typeof window === 'undefined' ? null : React.createElement
configure(factory, React.Fragment, React, { hydratingEvents: true })

export default function Settings() {
  const [email, setEmail] = useState('team@example.com')
  const [saved, setSaved] = useState('')
  const save = () => setSaved(email)
  return (
    <main>
      <h1>Notification settings</h1>
      <label>
        Email{' '}
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <Button label="Save" onClick={save} />
      {saved && <p role="status">Saved {saved}</p>}
    </main>
  )
}
