import { useRef, useState } from 'react'

export function App() {
  const input = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<{ name: string, url: string }>()
  const [hideName, setHideName] = useState(false)
  function change(file?: File) {
    setHideName(false)
    if (preview) URL.revokeObjectURL(preview.url)
    setPreview(file ? { name: file.name, url: URL.createObjectURL(file) } : undefined)
  }
  return <main>
    <input ref={input} type="file" aria-label="Avatar" onChange={event => change(event.target.files?.[0])} />
    {preview && <><img alt="Avatar preview" src={preview.url} />{!hideName && <p>{preview.name}</p>}</>}
    <button onClick={() => { setHideName(true); if (input.current) input.current.value = '' }}>Reset</button>
  </main>
}
