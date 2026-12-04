import { Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  return (
    <main>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const d = new FormData(e.currentTarget)
          document.querySelector('[role=status]').textContent =
            `country=${d.get('country')}. Region omitted because it is disabled.`
        }}
      >
        <Select
          label="Country"
          name="country"
          defaultValue="ca"
          options={[{ value: 'ca', label: 'Canada' }]}
        />
        <Select
          label="Region"
          name="region"
          defaultValue="west"
          options={[{ value: 'west', label: 'West' }]}
          disabled
        />
        <button type="submit">Save profile</button>
        <div role="status" />
      </form>
    </main>
  )
}
