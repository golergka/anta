import { Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  return (
    <main>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          document.querySelector('[role=status]').textContent = new FormData(
            e.currentTarget,
          )
            .getAll('language')
            .join(',')
        }}
      >
        <Select
          label="Languages"
          name="language"
          selection="multiple"
          options={[
            { value: 'en', label: 'English' },
            { value: 'es', label: 'Spanish' },
          ]}
        />
        <button>Submit</button>
        <div role="status" />
      </form>
    </main>
  )
}
