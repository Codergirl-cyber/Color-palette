import { useState } from 'react'

const NAV_ITEMS = ['Product', 'Workflow', 'Pricing']

const FEATURES = [
  {
    tag: '01 · Planning',
    title: 'Outcome-led roadmaps',
    body: 'Group quarterly milestones by customer impact rather than noisy ticket lists.',
  },
  {
    tag: '02 · Critique',
    title: 'Anchored design notes',
    body: 'Leave decisions directly beside live tokens and layout specifications.',
  },
  {
    tag: '03 · Handoff',
    title: 'Versioned token export',
    body: 'Sync light, dark, and typographic scales straight to engineering repos.',
  },
]

const WORKSPACE_ROWS = [
  { task: 'Token contrast audit', owner: 'Design Systems', status: 'Ready' },
  { task: 'Navigation keyboard pass', owner: 'Frontend', status: 'In review' },
  { task: 'Checkout copy polish', owner: 'Editorial', status: 'Scheduled' },
]

export function LandingPagePreview() {
  const [activeNav, setActiveNav] = useState(0)
  const [planCycle, setPlanCycle] = useState('Annual')

  return (
    <div className="pv-shell pv-landing">
      <header className="pv-topbar">
        <span className="pv-wordmark">fieldwork<span className="pv-dot">.</span></span>
        <nav className="pv-nav" aria-label="SaaS landing navigation">
          {NAV_ITEMS.map((item, index) => (
            <button
              key={item}
              type="button"
              className={`pv-nav-btn${activeNav === index ? ' is-active' : ''}`}
              onClick={() => setActiveNav(index)}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="pv-topbar-actions">
          <button
            type="button"
            className="pv-btn pv-btn-ghost"
            onClick={() => setPlanCycle(planCycle === 'Annual' ? 'Monthly' : 'Annual')}
          >
            {planCycle} billing
          </button>
          <button type="button" className="pv-btn pv-btn-primary">Start trial</button>
        </div>
      </header>

      <section className="pv-landing-hero">
        <div className="pv-landing-hero-copy">
          <span className="pv-kicker">Calm workspace software · v2.4</span>
          <h3>Ship product decisions without the noise.</h3>
          <p className="pv-lead">
            Organize specs, design critique, and release checklists in one structured place built for small product teams.
          </p>
          <div className="pv-btn-row">
            <button type="button" className="pv-btn pv-btn-primary">
              Start free trial <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="pv-btn pv-btn-secondary">
              Explore live workspace
            </button>
          </div>
        </div>

        <div className="pv-product-mockup" aria-label="Product interface preview">
          <div className="pv-mockup-bar">
            <span className="pv-badge">CYCLE 08</span>
            <span className="pv-meta">12 active specs · {planCycle} workspace</span>
          </div>
          <div className="pv-mockup-list">
            {WORKSPACE_ROWS.map((row) => (
              <div className="pv-mockup-row" key={row.task}>
                <div>
                  <strong>{row.task}</strong>
                  <span>{row.owner}</span>
                </div>
                <span className="pv-pill">{row.status}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pv-landing-features" aria-label="Key capabilities">
        <div className="pv-section-head">
          <h4>Built for steady product cadence</h4>
          <span>{NAV_ITEMS[activeNav]} overview</span>
        </div>
        <div className="pv-grid-3">
          {FEATURES.map((feature) => (
            <article className="pv-card" key={feature.title}>
              <span className="pv-card-eyebrow">{feature.tag}</span>
              <h5>{feature.title}</h5>
              <p>{feature.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="pv-cta-banner">
        <div>
          <span className="pv-kicker">Ready in minutes</span>
          <h4>Bring your team’s design and engineering notes together.</h4>
        </div>
        <button type="button" className="pv-btn pv-btn-primary">Create workspace</button>
      </section>
    </div>
  )
}
