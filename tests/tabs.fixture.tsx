/** @jsxImportSource @antadesign/anta */
import { render } from 'preact'
import { useState } from 'preact/hooks'
import { Tabs } from '../src/components/Tabs'
import { TabPanel } from '../src/components/TabPanel'
import { Steps } from '../src/components/Steps'
import '../src/elements/a-steps'
import '../src/elements/a-tabs'
import '../src/elements/a-tab'
import '../src/elements/a-tabpanel'

function ClosableTabs({ controlled = false }: { controlled?: boolean }) {
  const [options, setOptions] = useState([
    { value: 'summary', label: 'Summary', closeLabel: 'Close Summary' },
    { value: 'history', label: 'History', closeLabel: 'Close History', disabled: true },
    { value: 'settings', label: 'Settings', closeLabel: 'Close Settings' },
    { value: 'archive', label: 'Archive', closeLabel: 'Close Archive' },
    { value: 'overview', label: 'Overview' },
  ])
  const [value, setValue] = useState('summary')
  return (
    <form id={controlled ? 'controlled-close' : 'uncontrolled-close'}>
      <Tabs
        orientation={controlled ? 'vertical' : 'horizontal'}
        label="Reports"
        defaultValue="summary"
        value={controlled ? value : undefined}
        options={options}
        onStateChange={(_event, { next }) => {
          if (next !== null && controlled) setValue(next)
        }}
        onClose={(closed, next) => {
          if (closed === 'archive') return
          setOptions(current => current.filter(option => option.value !== closed))
          if (next !== null && controlled) setValue(next)
        }}
      >
        {options.map(option => (
          <TabPanel key={option.value} value={option.value}>{option.label} report</TabPanel>
        ))}
      </Tabs>
    </form>
  )
}

function TabsWithActions() {
  const [activityOpen, setActivityOpen] = useState(true)
  const [pinned, setPinned] = useState(false)
  const [filter, setFilter] = useState('')
  const [tabChanges, setTabChanges] = useState(0)
  const options = [
    { value: 'overview', label: 'Overview' },
    {
      value: 'activity',
      label: 'Activity',
      closeLabel: 'Close Activity',
      action: (
        <>
          <button type="button" aria-pressed={pinned} onClick={() => setPinned(current => !current)}>
            Pin Activity
          </button>
          <input type="text" aria-label="Filter Activity" onChange={event => setFilter(event.currentTarget.value)} />
        </>
      ),
    },
    { value: 'settings', label: 'Settings' },
  ].filter(option => activityOpen || option.value !== 'activity')

  return (
    <section id="tabs-with-actions">
      <Tabs
        label="Report views"
        defaultValue="overview"
        options={options}
        onChange={() => setTabChanges(current => current + 1)}
        onClose={() => setActivityOpen(false)}
      >
        {options.map(option => (
          <TabPanel key={option.value} value={option.value}>{option.label} report</TabPanel>
        ))}
      </Tabs>
      <output aria-label="Tab change count">{tabChanges}</output>
      <output aria-label="Committed filter">{filter}</output>
    </section>
  )
}

render(
  <>
    <section id="basic-tabs">
      <Tabs
        defaultValue="account"
        label="Settings"
        options={[
          { value: 'account', label: 'Account' },
          { value: 'security', label: 'Security' },
          { value: 'billing', label: 'Billing' },
        ]}
      >
        <TabPanel value="account" tabIndex={0} data-panel="account">Account settings</TabPanel>
        <TabPanel value="security">Security settings</TabPanel>
        <TabPanel value="billing">Billing settings</TabPanel>
      </Tabs>
    </section>
    <ClosableTabs />
    <ClosableTabs controlled />
    <TabsWithActions />
    <a-tabs id="raw-group" role="group" default-state="activity">
      <a-tabs-list role="tablist" aria-label="Workspace views">
        <a-tab role="tab" value="overview" tabIndex={-1}>Overview</a-tab>
        <a-tab role="tab" value="activity" tabIndex={0}>Activity</a-tab>
        <a-tab role="tab" value="settings" tabIndex={-1}>Settings</a-tab>
      </a-tabs-list>
      <input type="text" aria-label="Filter views" />
    </a-tabs>
    <a-tabs id="raw-tablist" role="tablist" aria-label="Raw views" tabIndex={0} default-state="overview">
      <a-tab role="tab" value="overview">Overview</a-tab>
      <a-tab role="tab" value="activity">Activity</a-tab>
      <a-tab role="tab" value="settings">Settings</a-tab>
    </a-tabs>
    <section id="sibling-tabs">
      <Tabs defaultValue="first" options={[{ value: 'first', label: 'First' }, { value: 'next', label: 'Next' }]}>
        <TabPanel value="first">First panel</TabPanel>
        <TabPanel value="next">Next panel</TabPanel>
      </Tabs>
      <Tabs defaultValue="second" options={[{ value: 'second', label: 'Second' }, { value: 'later', label: 'Later' }]}>
        <TabPanel value="second">Second panel</TabPanel>
        <TabPanel value="later">Later panel</TabPanel>
      </Tabs>
    </section>
    <section id="nested-tabs">
      <Tabs defaultValue="outer" options={[{ value: 'outer', label: 'Outer' }, { value: 'other', label: 'Other' }]}>
        <Tabs defaultValue="inner" options={[{ value: 'inner', label: 'Inner' }]}>
          <TabPanel value="inner">Inner panel</TabPanel>
        </Tabs>
        <TabPanel value="outer">Outer panel</TabPanel>
        <TabPanel value="other">Other panel</TabPanel>
      </Tabs>
    </section>
    <section id="nested-steps">
      <Steps defaultValue="stage" options={[{ value: 'stage', label: 'Stage', state: 'loading' }]}>
        <Tabs defaultValue="inner" options={[{ value: 'inner', label: 'Inner' }]}>
          <TabPanel value="inner">Inner step panel</TabPanel>
        </Tabs>
        <TabPanel value="stage">Stage panel</TabPanel>
      </Steps>
    </section>
  </>,
  document.querySelector('#mount')!,
)
