import { Avatar } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const person = { id: 'user42', name: 'Ada Stone' }
export function App() {
  return <main><h1>Profile</h1>
    <Avatar seed={person.name} name={person.name} />
    <h2>{person.name}</h2>
  </main>
}
