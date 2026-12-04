import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'

type File = 'main.sql' | 'schema.yml'

export function App() {
  const [files, setFiles] = useState<File[]>(['main.sql', 'schema.yml'])
  const [active, setActive] = useState<File>('main.sql')
  const tabs = useRef(new Map<File, HTMLButtonElement>())
  const focusAfterClose = useRef<File | undefined>(undefined)

  useLayoutEffect(() => {
    if (focusAfterClose.current)
      tabs.current.get(focusAfterClose.current)?.focus()
    focusAfterClose.current = undefined
  }, [files])

  function selectWithArrow(event: KeyboardEvent, file: File) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return

    event.preventDefault()
    const increment = event.key === 'ArrowRight' ? 1 : -1
    const next =
      files[(files.indexOf(file) + increment + files.length) % files.length]
    setActive(next)
    tabs.current.get(next)?.focus()
  }

  function close(file: File) {
    const remaining = files.filter((item) => item !== file)
    if (remaining.length) setActive(remaining[0])
    focusAfterClose.current = remaining[0]
    setFiles(remaining)
  }

  if (!files.length) return <p>No tabs</p>

  return (
    <>
      <div
        role="tablist"
        aria-label="Editor files"
        style={{ display: 'flex', gap: 8 }}
      >
        {files.map((file) => (
          <div key={file}>
            <button
              type="button"
              ref={(element) => {
                if (element) tabs.current.set(file, element)
                else tabs.current.delete(file)
              }}
              role="tab"
              aria-selected={active === file}
              tabIndex={active === file ? 0 : -1}
              onClick={() => setActive(file)}
              onKeyDown={(event) => selectWithArrow(event, file)}
            >
              {file}
            </button>
            <button
              type="button"
              aria-label={`Close ${file}`}
              onClick={() => close(file)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <p role="tabpanel">
        {active === 'main.sql' ? 'SELECT 1;' : 'version: 1'}
      </p>
    </>
  )
}
