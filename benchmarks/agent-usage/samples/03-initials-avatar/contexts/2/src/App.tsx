import { Text } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const account = { name: 'Jamie Doe', role: 'Admin' }

export function App() {
  return (
    <aside aria-label="Account" style={{ maxWidth: 240, padding: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'grid' }}>
          <Text>{account.name}</Text>
          <Text size="small" priority="tertiary">{account.role}</Text>
        </div>
      </div>
    </aside>
  )
}
