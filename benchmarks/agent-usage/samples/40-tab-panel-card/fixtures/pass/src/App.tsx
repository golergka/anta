import { Tabs, TabPanel } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const tabs = [
  { value: 'profile', label: 'Profile' },
  { value: 'security', label: 'Security' },
]
export function App() {
  return (
    <main style={{ background: '#eef1f5', minHeight: '100vh', padding: 24 }}>
      <style>
        {
          '.panel-card { background: white; border-radius: 8px; padding: 24px; }'
        }
      </style>
      <h1>Account</h1>
      <section className="panel-card">
        <h2>Summary</h2>
        <p>Account overview</p>
      </section>
      <h2>Settings</h2>
      <Tabs label="Settings" options={tabs} defaultValue="profile">
        <TabPanel value="profile">
          <div className="panel-card">
            <p>Profile preferences</p>
          </div>
        </TabPanel>
        <TabPanel value="security">
          <div className="panel-card">
            <p>Security preferences</p>
          </div>
        </TabPanel>
      </Tabs>
    </main>
  )
}
