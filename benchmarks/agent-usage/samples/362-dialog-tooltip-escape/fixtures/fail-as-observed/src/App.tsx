import { useState } from 'react'
import { Button, Dialog, Text, Title, Tooltip } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
import './styles.css'

export function App() {
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <main className="app-shell">
      <section className="welcome-card" aria-labelledby="welcome-title">
        <p className="eyebrow">Preferences</p>
        <Title id="welcome-title" level={1}>
          A quiet place to configure things
        </Title>
        <Text>
          There are no settings to show yet. Open the dialog to explore the
          keyboard behavior.
        </Text>
        <Button priority="primary" onClick={() => setSettingsOpen(true)}>
          Open settings
        </Button>
      </section>

      <Dialog
        open={settingsOpen}
        onStateChange={(_event, { next }) => setSettingsOpen(next)}
        header={<Title level={2}>Settings</Title>}
        closable
      >
        <div className="settings-content">
          <Text>Manage your preferences here.</Text>
          <Button aria-label="Help" aria-description="More information">
            Help
            <Tooltip delay={0} placement="top">
              More information
            </Tooltip>
          </Button>
        </div>
      </Dialog>
    </main>
  )
}
