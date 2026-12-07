/** @jsxImportSource @antadesign/anta */
// Mount Tabs and TabList examples for browser navigation and focus tests.
import { render } from 'preact'
import { useState } from 'preact/hooks'
import { Button } from '../src/components/Button'
import { Tab } from '../src/components/Tab'
import { TabList } from '../src/components/TabList'
import { Tabs } from '../src/components/Tabs'
import { TabPanel } from '../src/components/TabPanel'
import { Steps } from '../src/components/Steps'
import '../src/elements/a-button'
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

function ActivatedSteps() {
  const [value, setValue] = useState('details')
  const [activations, setActivations] = useState<string[]>([])
  return (
    <section id="activated-steps">
      <Steps
        label="Setup progress"
        value={value}
        options={[
          { value: 'details', label: 'Details', state: 'completed' },
          { value: 'review', label: 'Review', state: 'incomplete' },
          { value: 'approve', label: 'Approve', state: 'incomplete', disabled: true },
          { value: 'finish', label: 'Finish', state: 'incomplete' },
        ]}
        onActivate={(next, { reselected }) => {
          setValue(next)
          setActivations(current => [...current, reselected ? `${next} again` : next])
        }}
      >
        <TabPanel value="details">Details preview</TabPanel>
        <TabPanel value="review">Review preview</TabPanel>
        <TabPanel value="finish">Finish preview</TabPanel>
      </Steps>
      <output aria-label="Phase activations">{activations.join(', ')}</output>
    </section>
  )
}

const openFiles = [
  { value: 'draft', name: 'Draft', closeLabel: 'Close Draft' },
  { value: 'history', name: 'History', closeLabel: 'Close History', disabled: true },
  { value: 'settings', name: 'Settings', closeLabel: 'Close Settings' },
  { value: 'readme', name: 'Readme' },
]

function FileTabs() {
  const [files, setFiles] = useState(openFiles)
  const [value, setValue] = useState('draft')
  const [activations, setActivations] = useState<string[]>([])
  const [commands, setCommands] = useState(0)
  const [closeRequest, setCloseRequest] = useState('')
  return (
    <section id="file-tabs">
      <TabList
        items={files}
        value={value}
        id="file-tab-strip"
        label="Open files"
        onActivate={(next, { reselected }) => {
          setActivations(current => [...current, reselected ? `${next} again` : next])
          setValue(next)
        }}
        onClose={(closed, next) => {
          setCloseRequest(`${closed} → ${next}`)
          setFiles(current => current.filter(file => file.value !== closed))
          if (next !== null) setValue(next)
        }}
        renderTab={(file, tabProps) => (
          <Tab
            {...tabProps}
            onKeyDown={event => {
              // Model a change to the focused file from a consumer command.
              if (event.key === 'F2') {
                setFiles(current => current.map(item => item === file ? { ...item, disabled: true } : item))
              }
            }}
          >
            <span>{file.name}</span>
            <small aria-hidden="true">.md</small>
          </Tab>
        )}
        renderAction={file => file.value === 'settings' ? (
          <Button label={`Pin ${file.name}`} onClick={() => setCommands(count => count + 1)} />
        ) : null}
      >
        {files.map(file => (
          <TabPanel key={file.value} value={file.value}>{file.name} document</TabPanel>
        ))}
      </TabList>
      <div data-file-previews="">
        {files.map(file => (
          <TabPanel key={file.value} tabsId="file-tab-strip" value={file.value}>{file.name} preview</TabPanel>
        ))}
      </div>
      <output aria-label="Activations">{activations.join(', ')}</output>
      <output aria-label="Pin activations">{commands}</output>
      <output aria-label="Close request">{closeRequest}</output>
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
    <ActivatedSteps />
    <FileTabs />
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
