import { useEffect, useRef, useState } from 'react'
export function App() {
  const list = useRef<HTMLDivElement>(null)
  const savedScroll = useRef(0)
  const [detail, setDetail] = useState(false)
  const [restored, setRestored] = useState(false)
  const [selected, setSelected] = useState('')
  useEffect(() => {
    const onpop = () => {
      setDetail(false)
      setRestored(true)
      requestAnimationFrame(() => {
        if (list.current) list.current.scrollTop = savedScroll.current
      })
    }
    addEventListener('popstate', onpop)
    return () => removeEventListener('popstate', onpop)
  }, [])
  const open = (name: string) => {
    savedScroll.current = list.current?.scrollTop ?? 0
    setSelected(name)
    history.pushState({ detail: name }, '', '#activity')
    setDetail(true)
  }
  return (
    <main>
      <h1>{detail ? 'Activity detail' : 'Activity page 2'}</h1>
      {detail && (
        <section>
          <h2>{selected}</h2>
          <p>Deployment detail</p>
        </section>
      )}
      {!detail && restored && (
        <p data-scroll-context>Activity context restored</p>
      )}
      <div
        ref={list}
        data-activity-list
        hidden={detail}
        style={{ maxHeight: 100, overflow: 'auto', paddingBottom: 200 }}
      >
        {['Deploy started', 'Deploy finished', 'Deploy verified'].map(
          (name) => (
            <button
              key={name}
              aria-pressed={selected === name}
              onClick={() => open(name)}
            >
              {name}
            </button>
          ),
        )}
      </div>
    </main>
  )
}
