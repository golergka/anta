import { TabPanel, Tabs, Tooltip } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return <main>
    <h1>Files</h1>
    <Tabs label="File views" defaultValue="recent" options={[
      { value: 'recent', children: <>Recent<Tooltip delay={50}>Newest items first</Tooltip></> },
      { value: 'starred', label: 'Starred' },
    ]}>
      <TabPanel value="recent">Recent files</TabPanel>
      <TabPanel value="starred">Starred files</TabPanel>
    </Tabs>
  </main>
}
