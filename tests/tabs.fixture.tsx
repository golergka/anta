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

function ActivatedTabs() {
  const [value, setValue] = useState('summary')
  const [choices, setChoices] = useState<string[]>([])
  return (
    <section id="activated-tabs">
      <Tabs
        value={value}
        options={[
          { value: 'summary', label: 'Summary' },
          { value: 'details', label: 'Details' },
          { value: 'history', label: 'History', disabled: true },
        ]}
        onActivate={(next, { reselected }) => {
          setChoices(current => [...current, reselected ? `${next} again` : next])
          setValue(next)
        }}
      >
        <TabPanel value="summary">Summary panel</TabPanel>
        <TabPanel value="details">Details panel</TabPanel>
      </Tabs>
      <button type="button" onClick={() => setValue('summary')}>Reset report</button>
      <output>{choices.join(', ')}</output>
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
    <ActivatedTabs />
    <section id="split-tabs">
      <Tabs id="split-strip" defaultValue="inbox" options={[
        { value: 'inbox', label: 'Inbox' },
        { value: 'saved', label: 'Saved' },
      ]} />
      <div className="split-layout-region">
        <TabPanel tabsId="split-strip" value="inbox"><a href="#inbox">Inbox link</a></TabPanel>
        <TabPanel tabsId="split-strip" value="saved"><a href="#saved">Saved link</a></TabPanel>
      </div>
    </section>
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
