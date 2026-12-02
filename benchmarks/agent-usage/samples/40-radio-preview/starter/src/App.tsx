import { useState } from 'react'
import { Button, RadioGroup } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const options = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS' },
]
export function App() {
  return (
    <main>
      <h1>Contact preferences</h1>
      <form>
        <RadioGroup
          name="channel"
          label="Channel"
          options={options}
          defaultValue="email"
        />
        <Button type="reset">Reset</Button>
      </form>
    </main>
  )
}
