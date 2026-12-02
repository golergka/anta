import { Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  return (
    <main>
      <form
        id="profile"
        onSubmit={(e) => {
          e.preventDefault()
          document.querySelector('[role=status]').textContent = new FormData(
            e.currentTarget,
          ).get('country')
        }}
      >
        <Select
          label="Country"
          name="country"
          form="profile"
          defaultValue="us"
          options={[
            { value: 'us', label: 'United States' },
            { value: 'ca', label: 'Canada' },
          ]}
        />
      </form>
      <button type="submit" form="profile">
        Save
      </button>
      <div role="status" />
    </main>
  )
}
