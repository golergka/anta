import { useState } from 'react'
import { Button, RadioGroup } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const options = [{ value: 'email', label: 'Email' }, { value: 'sms', label: 'SMS' }]
export function App() {
  const [channel, setChannel] = useState('email')
  return <main>
    <h1>Contact preferences</h1>
    <form>
      <RadioGroup name="channel" label="Channel" options={options} value={channel} onStateChange={(_, { next, reason }) => { if (reason === 'reset') setChannel('email'); else if (next) setChannel(next) }} />
      <output>{channel}</output>
      <Button type="reset">Reset</Button>
    </form>
  </main>
}
