import { useState } from 'react'
import { TabPanel, Tabs } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [view, setView] = useState('overview')
  return (
    <main>
      <Tabs
        label="Report views"
        value={view}
        options={[
          { value: 'overview', label: 'Overview' },
          { value: 'activity', label: 'Activity' },
        ]}
        onStateChange={(_event, { next }) => {
          if (next) setView(next)
        }}
      >
        <TabPanel value="overview">
          <h2>Project overview</h2>
        </TabPanel>
        <TabPanel value="activity">
          <h2>Recent activity</h2>
        </TabPanel>
      </Tabs>
    </main>
  )
}
