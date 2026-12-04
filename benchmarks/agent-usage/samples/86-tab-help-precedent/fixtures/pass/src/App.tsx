import { TabPanel, Tabs, Tooltip } from '@antadesign/anta/bundle'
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
              children: (
                <>
                  Recent<Tooltip delay={50}>Newest items first</Tooltip>
                </>
              ),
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
