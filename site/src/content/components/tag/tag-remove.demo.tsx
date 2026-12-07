import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Button, Tag } from '@antadesign/anta'

export default function TagRemoveDemo() {
  const [visible, setVisible] = useState(true)
  const controls = useRef<HTMLDivElement>(null)
  const previousVisible = useRef(visible)

  useLayoutEffect(() => {
    if (previousVisible.current !== visible) {
      controls.current?.querySelector<HTMLElement>('a-button, button')?.focus()
      previousVisible.current = visible
    }
  }, [visible])

  return (
    <div ref={controls} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      {visible && (
        <Tag tone="info" label="Frontend" onRemove={() => setVisible(false)} />
      )}
      {!visible && (
        <Button size="small" label="Reset example" onClick={() => setVisible(true)} />
      )}
    </div>
  )
}
