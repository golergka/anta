import { useEffect, useRef, useState } from 'react'
import { Tooltip, isContainedEvent } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const card = useRef<HTMLDivElement>(null)
  const [selections, setSelections] = useState(0)
  const [helpful, setHelpful] = useState(0)

  useEffect(() => {
    const element = card.current!
    const select = (event: Event) => { if (!isContainedEvent(event)) setSelections(count => count + 1) }
    element.addEventListener('click', select)
    return () => element.removeEventListener('click', select)
  }, [])

  return <main>
    <h1>Release dashboard</h1>
    <div ref={card} style={{ margin: 50, padding: 32, border: '1px solid gray' }}>
      <h2>Release 3.4</h2>
      <p>Click this card to select the release.</p>
      <span tabIndex={0}>Guide
        <Tooltip containEvents="native" delay={50}>Read the <a href="#guide">guide</a>.</Tooltip>
      </span>
      <p><span tabIndex={0}>Release notes
        <Tooltip containEvents={true} delay={50}>Changes in this release <button onClick={() => setHelpful(count => count + 1)}>Mark helpful</button></Tooltip>
      </span></p>
    </div>
    <p>Card selections: {selections}</p>
    <p>Helpful: {helpful}</p>
  </main>
}
