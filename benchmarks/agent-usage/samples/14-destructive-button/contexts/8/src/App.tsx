import { useState } from 'react'
import { Button, Title, Text } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const actions = [
  { label: 'Save changes', message: 'Changes saved', primary: true },
  { label: 'Remove access', message: 'Confirm removal', primary: false },
]

export function App() {
  const [message, setMessage] = useState('')
  return (
    <main style={{ maxWidth: 480, margin: '24px auto', paddingInline: 16 }}>
      <Title level={1}>Workspace access</Title>
      <Text>Maya can edit files in this workspace.</Text>
      <div style={{ display: 'flex', gap: 8 }}>
        {actions.map(action => (
          <Button key={action.label} label={action.label}
            priority={action.primary ? 'primary' : 'secondary'}
            onClick={() => setMessage(action.message)} />
        ))}
      </div>
      {message && <p role="status">{message}</p>}
    </main>
  )
}
