import { useRef, useState } from 'react'
export function App() {
  const [value, set] = useState('A')
  const buttons = useRef({})
  return (
    <>
      <div>
        {['A', 'B'].map((name, index) => (
          <button
            key={name}
            ref={(el) => {
              buttons.current[name] = el
            }}
            aria-pressed={value === name}
            style={{
              background: 'white',
              border: 0,
              borderBottom:
                value === name ? '2px solid black' : '2px solid transparent',
            }}
            onClick={() => set(name)}
            onKeyDown={(e) => {
              if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
              const next = index === 0 ? 'B' : 'A'
              buttons.current[next].focus()
              set(next)
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div>{value === 'A' ? 'One' : 'Two'}</div>
    </>
  )
}
