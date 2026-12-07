// Compile public selection examples to check their prop and callback contracts.
import { Calendar, InputDate, Tab, TabList, type CalendarProps } from '@antadesign/anta'
import type { Dispatch, SetStateAction } from 'react'

const controlled: CalendarProps = { value: null }
const uncontrolled: CalendarProps = { defaultValue: null }
Calendar(controlled)
Calendar(uncontrolled)
Calendar({ value: undefined, defaultValue: '2026-10-08' })
Calendar({ value: '' })

;<Calendar value={null} defaultValue={null} onValueChange={(_event, attrs) => {
  const date: string | null = attrs.value
  date?.toLowerCase()
  // @ts-expect-error An empty Calendar reports null, rather than only a string.
  attrs.value.toLowerCase()
  // @ts-expect-error Date callbacks must retain their string/null type.
  const numeric: number | null = attrs.value
  void numeric
}} onStateChange={(_event, detail) => {
  const next: string | null = detail.next
  const prev: string | null = detail.prev
  void [next, prev]
}} />
;<Calendar defaultValue={null} />

// @ts-expect-error Dates do not accept numeric values.
Calendar({ value: 25 })
// @ts-expect-error A default is a single date or null, rather than an array.
Calendar({ defaultValue: ['2026-10-08'] })
// @ts-expect-error InputDate retains its string-valued text-field contract.
InputDate({ value: null })

;<a-menu onmenucloseaction={event => {
  const action: string = event.detail.value
  void action
}} />

// @ts-expect-error Menu close actions are specific to a-menu.
;<a-expander onmenucloseaction={() => {}} />

const files = [{ value: 'draft', title: 'Draft' }, { value: 'saved', title: 'Saved' }] as const
type FileValue = (typeof files)[number]['value']
declare const setActiveFile: Dispatch<SetStateAction<FileValue>>

;<TabList items={files} value="draft" renderTab={(file, tabProps) => {
  const title: 'Draft' | 'Saved' = file.title
  // @ts-expect-error The renderer receives an item from the supplied list.
  const missing = file.filename
  void missing
  return <Tab {...tabProps}>{title}</Tab>
}} renderAction={file => <button>Pin {file.title}</button>} onActivate={(value, detail) => {
  const activated: FileValue = value
  const reported: FileValue = detail.value
  const repeated: boolean = detail.reselected
  void [activated, reported, repeated]
}} onClose={(value, nextValue) => {
  const closed: FileValue = value
  setActiveFile(current => nextValue ?? current)
  // @ts-expect-error Closing the last tab can report null as the next value.
  setActiveFile(nextValue)
  void closed
}} />

;<TabList items={files} defaultValue="saved" onActivate={setActiveFile} renderTab={(file, props) => <Tab {...props}>{file.title}</Tab>} />

// @ts-expect-error Controlled selection must be a value in the supplied items.
;<TabList items={files} value="missing" renderTab={(file, props) => <Tab {...props}>{file.title}</Tab>} />
