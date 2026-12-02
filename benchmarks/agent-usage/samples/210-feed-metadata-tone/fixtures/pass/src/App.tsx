import { Text } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const events = [
  ['Deploy preview', 'Alex Kim', '12 min ago', 'Done'],
  ['Review permissions', 'Drew Patel', '48 min ago', 'In review'],
  ['Sync completed', 'Rory Chen', 'Yesterday', 'Done'],
]

export function App() {
  return (
    <main style={{ color: '#161e19', background: 'white' }}>
      <h1>Recent activity</h1>
      {events.map(([title, author, time, status]) => (
        <article key={title}>
          <h2>{title}</h2>
          <Text>{author}</Text>
          <Text>
            <time style={{ fontSize: 12, color: '#58655c' }}>{time}</time>
          </Text>
          <Text>Workspace</Text>
          <strong>{status}</strong>
        </article>
      ))}
    </main>
  )
}
