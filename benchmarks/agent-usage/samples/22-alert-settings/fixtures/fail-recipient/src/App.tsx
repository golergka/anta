import { useState } from 'react'
import { Input, Select, Switch } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

type Settings = { alerts: boolean | Event; channel: string; recipient: string }

export function App() {
  const [settings, setSettings] = useState<Settings>({
    alerts: false,
    channel: 'email',
    recipient: '',
  })
  return (
    <main>
      <Switch
        label="Alerts"
        checked={Boolean(settings.alerts)}
        onStateChange={(_, { next }) =>
          setSettings((previous) => ({ ...previous, alerts: next }))
        }
      />
      <Select
        label="Channel"
        value={settings.channel}
        options={[
          { label: 'Email', value: 'email' },
          { label: 'SMS', value: 'sms' },
        ]}
        onValueChange={(channel) =>
          setSettings((previous) => ({
            ...previous,
            channel: channel ?? 'email',
          }))
        }
      />
      <Input
        label="Recipient"
        value={settings.recipient}
        onValueChange={(event) =>
          setSettings((previous) => ({ ...previous, recipient: event }))
        }
      />
      <section aria-label="Preview">
        <pre>{JSON.stringify(settings, null, 2)}</pre>
      </section>
    </main>
  )
}
