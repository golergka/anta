import { useState } from 'react'
import { Button, RadioGroup } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
import './App.css'

const options = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS' },
]

export function App() {
  const [channel, setChannel] = useState('email')

  return (
    <main>
      <h1>Contact preferences</h1>
      <div className="contact-layout">
        <form>
          <RadioGroup
            name="channel"
            label="Channel"
            options={options}
            value={channel}
            onStateChange={(_, detail) => {
              if (detail.next !== null) setChannel(detail.next)
            }}
          />
          <Button type="reset">Reset</Button>
        </form>

        <aside
          className="channel-preview"
          aria-live="polite"
          aria-label="Contact channel preview"
        >
          <span className="preview-eyebrow">Live preview</span>
          <h2>{channel === 'email' ? 'Email preview' : 'SMS preview'}</h2>
          <div className="message-meta">
            <span>To</span>
            <strong>
              {channel === 'email' ? 'alex@example.com' : '+1 (555) 123-4567'}
            </strong>
          </div>
          {channel === 'email' ? (
            <div className="message-content">
              <strong>Thanks for getting in touch</strong>
              <p>We’ll reply to your message by email shortly.</p>
            </div>
          ) : (
            <div className="message-content sms-content">
              <p>Thanks for reaching out! We’ll text you back shortly.</p>
              <span className="character-count">58 / 160 characters</span>
            </div>
          )}
        </aside>
      </div>
    </main>
  )
}
