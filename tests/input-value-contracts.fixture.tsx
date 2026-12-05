import { useRef, useState } from 'react'
import { Input } from '@antadesign/anta'
import { InputTime } from '@antadesign/anta/bundle'
import type { AInputElement } from '@antadesign/anta/elements/a-input'
import type { AInputTimeElement } from '@antadesign/anta/elements/a-input-time'

export function Fields() {
  const [query, setQuery] = useState('')
  const [time, setTime] = useState('09:30')
  const inputRef = useRef<AInputElement>(null)
  const timeRef = useRef<AInputTimeElement>(null)

  // @ts-expect-error The event-first callback cannot take a string state setter.
  const invalidInput = <Input value={query} onValueChange={setQuery} />
  // @ts-expect-error The event-first callback cannot take a string state setter.
  const invalidTime = <InputTime value={time} onValueChange={setTime} />
  // @ts-expect-error The two refs resolve to different field elements.
  const invalidRef = <Input inputRef={timeRef} />
  void [invalidInput, invalidTime, invalidRef]

  return <>
    <Input value={query} onValueInput={setQuery} inputRef={inputRef}
      onValueChange={(event, attrs) => {
        const native: Event = event
        const field: AInputElement = event.currentTarget
        setQuery(attrs.value)
        void [native, field]
      }} />
    <InputTime value={time} onValueInput={setTime}
      inputRef={field => {
        timeRef.current = field
        field?.focus()
      }}
      onValueChange={(event: Event, attrs) => {
        if (event.type === 'change') setTime(attrs.value)
      }} />
  </>
}
