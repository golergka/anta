import { TabPanel, Tabs } from '@antadesign/anta'
import '@antadesign/anta/dist/bundle.css'
import './app.css'

const tabOptions = [
  { value: 'overview', label: 'Overview' },
  { value: 'activity', label: 'Activity' },
]

export function App() {
  return (
    <main className="app-shell">
      <section className="tabs-card" aria-labelledby="page-title">
        <p className="eyebrow">Workspace</p>
        <h1 id="page-title">Project updates</h1>

        <Tabs
          defaultValue="overview"
          label="Project update sections"
          options={tabOptions}
          priority="tertiary"
        >
          <TabPanel value="overview" className="tab-panel">
            <p>See the latest status and priorities for this project.</p>
            <a href="#overview-details">View overview details</a>
          </TabPanel>
          <TabPanel value="activity" className="tab-panel">
            <p>Review the most recent changes and team contributions.</p>
            <a href="#activity-details">View activity details</a>
          </TabPanel>
        </Tabs>
      </section>
    </main>
  )
}
