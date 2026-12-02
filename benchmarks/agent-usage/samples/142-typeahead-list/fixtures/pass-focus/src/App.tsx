import { useRef } from 'react'
const items = ['Build', 'Browse', 'Deploy', 'Delete']
export function App() {
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const cycle = (key: string) => {
    const matches = items.map((item, index) => item.toLowerCase().startsWith(key.toLowerCase()) ? index : -1).filter(index => index >= 0)
    if (!matches.length) return
    const current = refs.current.findIndex(element => element === document.activeElement)
    refs.current[matches[(matches.indexOf(current) + 1) % matches.length]]?.focus()
  }
  return <main><h1>Commands</h1><div role="list" tabIndex={0} onKeyDown={event => cycle(event.key)}>{items.map((item, index) => <button role="listitem" key={item} ref={element => { refs.current[index] = element }}>{item}</button>)}</div></main>
}
