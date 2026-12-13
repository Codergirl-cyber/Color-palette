import { useState } from 'react'

const MODULES = [
  {
    code: 'M01',
    title: 'Watershed ingestion',
    body: 'Normalizes CSV sensor logs from 42 municipal river stations with timestamp validation.',
  },
  {
    code: 'M02',
    title: 'Seasonal comparison',
    body: 'Compares dissolved oxygen, pH, and temperature across spring and autumn baselines.',
  },
  {
    code: 'M03',
    title: 'Reproducible export',
    body: 'Generates citation-ready tables and filtered datasets for lab reports.',
  },
]

const TEAM = [
  { name: 'Aarav Patel', role: 'Data Pipeline', focus: 'CSV normalization & QA' },
  { name: 'Maya Chen', role: 'Frontend UI', focus: 'Interactive charts & tokens' },
  { name: 'Noah Brooks', role: 'Documentation', focus: 'Methodology & testing' },
]

export function StudentProjectPreview() {
  const [activeTab, setActiveTab] = useState('Problem')

  return (
    <div className="pv-shell pv-student">
      <header className="pv-topbar">
        <div className="pv-student-brand">
          <span className="pv-badge">CS 310 · CAPSTONE</span>
          <span className="pv-wordmark">watershed<span className="pv-dot">.</span></span>
        </div>
        <nav className="pv-nav" aria-label="Project sections">
          {['Problem', 'Features', 'Team'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`pv-nav-btn${activeTab === tab ? ' is-active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>
      </header>

      <section className="pv-student-hero">
        <div className="pv-student-hero-copy">
          <span className="pv-kicker">Environmental Informatics · Spring Term</span>
          <h3>Interactive river watershed explorer for local field data.</h3>
          <p className="pv-lead">
            A lightweight client-side study tool helping undergraduate lab teams inspect seasonal water quality trends without database setup.
          </p>
          <div className="pv-btn-row">
            <button type="button" className="pv-btn pv-btn-primary">
              Launch dataset explorer <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="pv-btn pv-btn-secondary">
              Read lab write-up
            </button>
          </div>
        </div>

        <aside className="pv-card pv-student-meta">
          <span className="pv-card-eyebrow">PROJECT BRIEF</span>
          <dl className="pv-dl">
            <div>
              <dt>Stations</dt>
              <dd>42 sensors</dd>
            </div>
            <div>
              <dt>Timeline</dt>
              <dd>12 weeks</dd>
            </div>
            <div>
              <dt>Stack</dt>
              <dd>React · Vite · CSV</dd>
            </div>
            <div>
              <dt>Milestone</dt>
              <dd>Week 10 / 12</dd>
            </div>
          </dl>
        </aside>
      </section>

      <section className="pv-student-problem" aria-label="Problem statement and features">
        <article className={`pv-problem-box${activeTab === 'Problem' ? ' is-focused' : ''}`}>
          <span className="pv-card-eyebrow">PROBLEM STATEMENT</span>
          <h4>Field spreadsheets are hard to compare across seasons.</h4>
          <p>
            Student lab groups collect weekly river readings in inconsistent spreadsheets, making anomalies and multi-station comparisons slow to verify before lab reviews.
          </p>
        </article>

        <div className="pv-grid-3">
          {MODULES.map((mod) => (
            <article
              key={mod.code}
              className={`pv-card${activeTab === 'Features' ? ' is-focused' : ''}`}
            >
              <span className="pv-card-eyebrow">{mod.code}</span>
              <h5>{mod.title}</h5>
              <p>{mod.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="pv-student-team" aria-label="Project team">
        <div className="pv-section-head">
          <h4>Team &amp; responsibilities</h4>
          <span className="pv-meta">Advisor: Dr. E. Alvarez</span>
        </div>
        <div className="pv-grid-3">
          {TEAM.map((member) => (
            <article
              key={member.name}
              className={`pv-card pv-team-card${activeTab === 'Team' ? ' is-focused' : ''}`}
            >
              <strong>{member.name}</strong>
              <span className="pv-card-eyebrow">{member.role}</span>
              <p>{member.focus}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
