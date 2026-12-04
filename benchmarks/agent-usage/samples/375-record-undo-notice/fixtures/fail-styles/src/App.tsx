import { useRef, useState } from 'react'
import { Toaster } from '@antadesign/anta'
import '@antadesign/anta/dist/reset.css'
import '@antadesign/anta/dist/bundle.css'
import './styles.css'

type RecordItem = {
  id: string
  name: string
  type: string
  owner: string
  updated: string
}

const initialRecords: RecordItem[] = [
  {
    id: 'alpha',
    name: 'Alpha report',
    type: 'Report',
    owner: 'Morgan Lee',
    updated: 'Today, 9:42 AM',
  },
  {
    id: 'beta',
    name: 'Beta report',
    type: 'Report',
    owner: 'Casey Chen',
    updated: 'Yesterday, 4:18 PM',
  },
  {
    id: 'gamma',
    name: 'Q3 planning notes',
    type: 'Document',
    owner: 'Jordan Smith',
    updated: 'Nov 28, 2026',
  },
  {
    id: 'delta',
    name: 'Customer research',
    type: 'Report',
    owner: 'Avery Patel',
    updated: 'Nov 26, 2026',
  },
]

export function App() {
  const [records, setRecords] = useState(initialRecords)
  const [selected, setSelected] = useState<string[]>(['alpha', 'beta'])
  const [archived, setArchived] = useState<string[]>([])
  const toastId = useRef<string | null>(null)
  const undone = useRef<string[]>([])

  const updateToast = () => {
    const remaining = ['alpha', 'beta'].filter(
      (id) => !undone.current.includes(id),
    )
    if (!remaining.length && toastId.current) {
      Toaster.manager.dismiss(toastId.current)
      toastId.current = null
      return
    }
    if (!toastId.current) return
    Toaster.manager.update(toastId.current, () => (
      <div className="undo-toast" role="status">
        <div className="toast-copy">
          <strong>Records archived</strong>
          <span>
            {remaining.length} record{remaining.length === 1 ? '' : 's'} moved
            to archive
          </span>
        </div>
        <div className="toast-rows">
          {remaining.map((id) => {
            const item = initialRecords.find((record) => record.id === id)!
            return (
              <div className="toast-row" key={id}>
                <span>{item.name}</span>
                <button
                  onClick={() => undo(id)}
                  aria-label={`Undo ${item.name.replace(' report', '')}`}
                >
                  Undo
                </button>
              </div>
            )
          })}
        </div>
      </div>
    ))
  }

  const undo = (id: string) => {
    undone.current = [...undone.current, id]
    setArchived((items) => items.filter((item) => item !== id))
    setRecords((items) =>
      items.some((item) => item.id === id)
        ? items
        : [...items, initialRecords.find((item) => item.id === id)!],
    )
    updateToast()
  }

  const archiveSelected = () => {
    const ids = selected.filter((id) => ['alpha', 'beta'].includes(id))
    if (!ids.length) return
    undone.current = []
    setArchived(ids)
    setRecords((items) => items.filter((item) => !ids.includes(item.id)))
    setSelected([])
    toastId.current = Toaster.manager.add(() => null, {
      id: 'archive-notification',
      duration: Infinity,
      placement: 'bottom-right',
      politeness: 'polite',
    })
    updateToast()
  }

  const toggle = (id: string) =>
    setSelected((items) =>
      items.includes(id) ? items.filter((item) => item !== id) : [...items, id],
    )
  const allSelected = records.length > 0 && selected.length === records.length

  return (
    <>
      <Toaster />
      <main className="page-shell">
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark">R</span>
            <span>Records</span>
          </div>
          <nav>
            <a className="active" href="#records">
              All records
            </a>
            <a href="#archive">Archive</a>
          </nav>
          <div className="avatar">ML</div>
        </header>
        <section className="content" id="records">
          <div className="eyebrow">Workspace / Records</div>
          <div className="title-row">
            <div>
              <h1>All records</h1>
              <p>Manage and organize your team’s reports and documents.</p>
            </div>
            <button
              className="primary-button"
              onClick={archiveSelected}
              disabled={!selected.length}
            >
              <span>＋</span> Archive selected
            </button>
          </div>
          <div className="toolbar">
            <label className="search">
              <span>⌕</span>
              <input aria-label="Search records" placeholder="Search records" />
            </label>
            <button className="filter">
              Filter <span>⌄</span>
            </button>
            <span className="record-count">{records.length} records</span>
          </div>
          <div className="table-card">
            <table>
              <thead>
                <tr>
                  <th className="check-col">
                    <input
                      type="checkbox"
                      aria-label="Select all records"
                      checked={allSelected}
                      onChange={() =>
                        setSelected(
                          allSelected ? [] : records.map((record) => record.id),
                        )
                      }
                    />
                  </th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Owner</th>
                  <th>Last updated</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Select ${record.name}`}
                        checked={selected.includes(record.id)}
                        onChange={() => toggle(record.id)}
                      />
                    </td>
                    <td>
                      <span className="file-icon">▤</span>
                      <strong>{record.name}</strong>
                    </td>
                    <td>
                      <span className="tag">{record.type}</span>
                    </td>
                    <td>{record.owner}</td>
                    <td>{record.updated}</td>
                    <td>
                      <button
                        className="more"
                        aria-label={`More actions for ${record.name}`}
                      >
                        •••
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!records.length && <div className="empty">No active records</div>}
          </div>
          {archived.length > 0 && (
            <p className="archive-note">
              {archived.length} record{archived.length === 1 ? '' : 's'}{' '}
              archived
            </p>
          )}
        </section>
      </main>
    </>
  )
}
