import { Button, Tag } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
import '@antadesign/anta/theme-antune.css'

export function App() {
  return <main className="light" style={{ background: 'var(--bg-2)', color: 'var(--text-2)', padding: 24 }}>
    <h1>Account settings</h1>
    <p>Manage your account preferences.</p>
    <Tag tone="brand">Current plan</Tag>
    <Button>Save changes</Button>
  </main>
}
