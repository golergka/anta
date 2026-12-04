import { useState } from 'react'
import { Expander } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [open, setOpen] = useState([false, false])
  return (
    <main>
      <button onClick={() => setOpen([false, false])}>Collapse all</button>
      {['How billing works', 'How exports work'].map((title, i) => (
        <Expander
          key={title}
          title={title}
          open={open[i]}
          onStateChange={(_, detail) =>
            setOpen((value) =>
              value.map((item, index) => (index === i ? detail.next : item)),
            )
          }
        >
          {title} answer
        </Expander>
      ))}
    </main>
  )
}
