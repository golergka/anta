import { TabPanel, Tabs } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const starredLabel =
  'Starred files and shared documents across all project workspaces'

export function App() {
  return (
    <main>
      <h1>Files</h1>
      <div style={{ width: 360 }}>
        <Tabs
          label="File views"
          defaultValue="recent"
          options={[
            {
              value: 'recent',
              children: <span title="Newest items first">Recent</span>,
            },
            { value: 'starred', label: starredLabel, tooltip: starredLabel },
          ]}
        >
          <TabPanel value="recent">Recent files</TabPanel>
          <TabPanel value="starred">Starred files</TabPanel>
        </Tabs>
      </div>
    </main>
  )
}
