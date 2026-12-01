import { useState } from 'react'
import { InputAutocomplete } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const teams = ['Design', 'Platform', 'Research']
const projects = [
  { value: 'atlas-17', label: 'Atlas' },
  { value: 'northstar-42', label: 'Northstar' },
]

export function App() {
  const [team, setTeam] = useState('')
  const [project, setProject] = useState('')
  return <main>
    <h1>Project assignment</h1>
    <InputAutocomplete label="Team" suggestions={teams} value={team} onValueChange={setTeam} />
    <p>Team text: {team || '(none)'}</p>
    <InputAutocomplete label="Project" suggestions={projects} onSelect={option => setProject(option.value)} />
    <p>Project ID: {project || '(none)'}</p>
  </main>
}
