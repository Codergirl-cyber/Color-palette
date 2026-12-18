import { useState } from 'react'

const MODULES = [
  {
    code: 'Module 1',
    title: 'Watershed ingestion',
    body: 'Cleans CSV sensor logs from 42 river stations and checks timestamps.',
  },
  {
    code: 'Module 2',
    title: 'Seasonal comparison',
    body: 'Compares oxygen, pH and temperature between spring and autumn.',
  },
  {
    code: 'Module 3',
    title: 'Reproducible export',
    body: 'Exports tables and filtered data for lab reports.',
  },
]

const TEAM = [
  { name: 'Aarav Patel', role: 'Data', focus: 'CSV cleaning and testing' },
  { name: 'Maya Chen', role: 'Frontend', focus: 'Charts and interface' },
  { name: 'Noah Brooks', role: 'Documentation', focus: 'Documentation and methods' },
]

export function StudentProjectPreview() {
  const [activeTab, setActiveTab] = useState('Problem')

  return (
    <div className="pv-shell pv-student">
      <header className="pv-topbar">
        <div className="pv-student-brand">
          <span className="pv-badge">CS 310 Capstone</span>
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
          <span className="pv-kicker">Environmental data · Spring term</span>
          <h3>Explore river water-quality data by season.</h3>
          <p className="pv-lead">
            A browser-based tool that helps lab teams compare seasonal water-quality readings, with no database to set up.
          </p>
          <div className="pv-btn-row">
            <button type="button" className="pv-btn pv-btn-primary">
              Open the explorer <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="pv-btn pv-btn-secondary">
              Read the write-up
            </button>
          </div>
        </div>

        <aside className="pv-card pv-student-meta">
          <span className="pv-card-eyebrow">Project details</span>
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
              <dd>Week 10 of 12</dd>
            </div>
          </dl>
        </aside>
      </section>

      <section className="pv-student-problem" aria-label="Problem statement and features">
        <article className={`pv-problem-box${activeTab === 'Problem' ? ' is-focused' : ''}`}>
          <span className="pv-card-eyebrow">The problem</span>
          <h4>Field spreadsheets are hard to compare across seasons.</h4>
          <p>
            Lab groups record weekly river readings in spreadsheets that all look different, so spotting unusual values and comparing stations takes too long.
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
          <h4>Team</h4>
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

export default StudentProjectPreview