import { useState } from 'react'
import { Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [title, setTitle] = useState(''),
    [result, setResult] = useState('')
  return (
    <main>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const submitter = e.nativeEvent.submitter
          setResult(
            `${submitter?.value === 'publish' ? 'Published' : 'Draft'}: ${title}`,
          )
        }}
      >
        <Input
          label="Title"
          value={title}
          onInput={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter')
              e.currentTarget.closest('form')?.requestSubmit()
          }}
        />
        <button name="intent" value="draft">
          Save draft
        </button>
        <button name="intent" value="publish">
          Publish
        </button>
        <div role="status">{result}</div>
      </form>
    </main>
  )
}
