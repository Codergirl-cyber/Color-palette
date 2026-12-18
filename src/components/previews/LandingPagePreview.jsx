import { useState } from 'react'

const NAV_ITEMS = ['Product', 'Workflow', 'Pricing']

const FEATURES = [
  {
    tag: 'Planning',
    title: 'Roadmaps by outcome',
    body: 'Group milestones by customer impact instead of long ticket lists.',
  },
  {
    tag: 'Collaboration',
    title: 'Feedback in context',
    body: 'Leave comments next to the exact component or spec they refer to.',
  },
  {
    tag: 'Handoff',
    title: 'Design token export',
    body: 'Send color and type tokens to your codebase in one step.',
  },
]

const WORKSPACE_ROWS = [
  { task: 'Review color contrast', owner: 'Design', status: 'Ready' },
  { task: 'Test keyboard navigation', owner: 'Engineering', status: 'In review' },
  { task: 'Update checkout copy', owner: 'Content', status: 'Scheduled' },
]

export function LandingPagePreview() {
  const [activeNav, setActiveNav] = useState(0)
  const [planCycle, setPlanCycle] = useState('Annual')

  return (
    <div className="pv-shell pv-landing">
      <header className="pv-topbar">
        <span className="pv-wordmark">planly<span className="pv-dot">.</span></span>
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
          <span className="pv-kicker">Project planning for small teams</span>
          <h3>Plan, review and ship in one place.</h3>
          <p className="pv-lead">
            Keep specs, design feedback and release checklists together, so everyone knows what to work on next.
          </p>
          <div className="pv-btn-row">
            <button type="button" className="pv-btn pv-btn-primary">
              Start free trial <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="pv-btn pv-btn-secondary">
              View demo
            </button>
          </div>
        </div>

        <div className="pv-product-mockup" aria-label="Product interface preview">
          <div className="pv-mockup-bar">
            <span className="pv-badge">Sprint 8</span>
            <span className="pv-meta">12 open tasks · {planCycle} plan</span>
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
          <h4>Everything your team needs</h4>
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
          <span className="pv-kicker">Get started</span>
          <h4>Bring your team’s work together.</h4>
        </div>
        <button type="button" className="pv-btn pv-btn-primary">Create workspace</button>
      </section>
    </div>
  )
}

export default LandingPagePreview