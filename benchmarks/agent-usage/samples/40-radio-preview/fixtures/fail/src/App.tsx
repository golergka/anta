import { useState } from 'react'
import { Button, RadioGroup } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
import './App.css'

const options = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS' },
]

const channelDetails = {
  email: {
    title: 'Email preview',
    description:
      'Your contact form will send messages to the email address you provide.',
    example: 'hello@example.com',
  },
  sms: {
    title: 'SMS preview',
    description:
      'Your contact form will send a text message to the phone number you provide.',
    example: '+1 (555) 123-4567',
  },
} as const

export function App() {
  const [channel, setChannel] = useState<'email' | 'sms'>('email')
  const preview = channelDetails[channel]

  return (
    <main>
      <h1>Contact preferences</h1>
      <div className="contact-layout">
        <form onReset={() => setChannel('email')}>
          <RadioGroup
            name="channel"
            label="Channel"
            options={options}
            value={channel}
            onValueChange={(_, { value }) => {
              if (value === 'email' || value === 'sms') setChannel(value)
            }}
          />
          <Button type="reset">Reset</Button>
        </form>

        <aside
          className="channel-preview"
          aria-live="polite"
          aria-label={`${preview.title} for ${channel}`}
        >
          <span className="preview-label">Live preview</span>
          <h2>{preview.title}</h2>
          <p>{preview.description}</p>
          <div className="preview-field">
            <span>
              {channel === 'email' ? 'Email address' : 'Phone number'}
            </span>
            <strong>{preview.example}</strong>
          </div>
        </aside>
      </div>
    </main>
  )
}
