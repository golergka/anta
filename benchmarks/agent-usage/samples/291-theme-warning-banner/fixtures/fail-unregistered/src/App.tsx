import { useState } from 'react'
import { Banner, Button } from '@antadesign/anta'

type Theme = 'light' | 'dark'

export function App() {
  const [theme, setTheme] = useState<Theme>('light')

  return (
    <main className={`app-shell ${theme}`}>
      <div className="page-header">
        <div>
          <p className="eyebrow">Account settings</p>
          <h1>Workspace access</h1>
        </div>
        <div className="theme-control" aria-label="Theme">
          <span className="theme-label">Theme</span>
          <div className="theme-options" role="group" aria-label="Choose theme">
            {(['light', 'dark'] as Theme[]).map((option) => (
              <button
                key={option}
                className={
                  theme === option ? 'theme-option selected' : 'theme-option'
                }
                type="button"
                aria-pressed={theme === option}
                onClick={() => setTheme(option)}
              >
                {option === 'light' ? 'Light' : 'Dark'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="content-card" aria-labelledby="subscription-heading">
        <p className="section-kicker">Subscription</p>
        <h2 id="subscription-heading">Plan &amp; billing</h2>
        <Banner
          tone="warning"
          closable={false}
          message="Subscription expires soon"
          actions={
            <Button label="Renew plan" priority="primary" tone="warning" />
          }
        >
          Renew before Friday to keep access.
        </Banner>
      </section>
    </main>
  )
}
