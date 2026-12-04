import { Tabs, TabPanel } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  return (
    <Tabs
      priority="tertiary"
      defaultValue="a"
      options={[
        { value: 'a', label: 'A' },
        { value: 'b', label: 'B' },
      ]}
    >
      <TabPanel value="a">One</TabPanel>
      <TabPanel value="b">Two</TabPanel>
    </Tabs>
  )
}
