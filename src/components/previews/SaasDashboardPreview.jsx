import { useState } from 'react'

const SIDEBAR_ITEMS = ['Overview', 'Latency', 'Deployments', 'Audit log']

const METRICS = [
  { label: 'Uptime (30d)', value: '99.98%', delta: '+0.03%' },
  { label: 'p95 latency', value: '142 ms', delta: '-11 ms' },
  { label: 'Requests per min', value: '24,810', delta: '+6.4%' },
  { label: 'Error budget', value: '94.2%', delta: 'Healthy' },
]

const CHART_BARS = [
  { day: 'Mon', primaryHeight: 54, secondaryHeight: 38 },
  { day: 'Tue', primaryHeight: 72, secondaryHeight: 48 },
  { day: 'Wed', primaryHeight: 64, secondaryHeight: 52 },
  { day: 'Thu', primaryHeight: 88, secondaryHeight: 61 },
  { day: 'Fri', primaryHeight: 79, secondaryHeight: 55 },
  { day: 'Sat', primaryHeight: 46, secondaryHeight: 32 },
  { day: 'Sun', primaryHeight: 58, secondaryHeight: 40 },
]

const SERVICE_TABLE = [
  { service: 'auth-gateway', region: 'us-east-1', latency: '42 ms', status: 'Operational' },
  { service: 'token-compiler', region: 'eu-west-1', latency: '96 ms', status: 'Operational' },
  { service: 'webhook-worker', region: 'us-west-2', latency: '184 ms', status: 'Degraded' },
  { service: 'asset-cdn', region: 'global', latency: '28 ms', status: 'Operational' },
]

export function SaasDashboardPreview() {
  const [activeNav, setActiveNav] = useState(0)
  const [range, setRange] = useState('7d')

  return (
    <div className="pv-shell pv-dashboard">
      <aside className="pv-dash-sidebar" aria-label="Dashboard navigation">
        <div className="pv-dash-brand">
          <span className="pv-wordmark">northstar<span className="pv-dot">.</span></span>
          <span className="pv-meta">Production</span>
        </div>
        <nav className="pv-dash-nav">
          {SIDEBAR_ITEMS.map((item, index) => (
            <button
              key={item}
              type="button"
              className={`pv-dash-nav-item${activeNav === index ? ' is-active' : ''}`}
              onClick={() => setActiveNav(index)}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="pv-dash-sidebar-note">
          <span className="pv-badge">No incidents</span>
          <p>All health checks are passing.</p>
        </div>
      </aside>

      <div className="pv-dash-main">
        <header className="pv-dash-header">
          <div>
            <span className="pv-kicker">Monitoring</span>
            <h3>{SIDEBAR_ITEMS[activeNav]} summary</h3>
          </div>
          <div className="pv-btn-row">
            <div className="pv-segmented" role="group" aria-label="Time range">
              {['24h', '7d', '30d'].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={range === item ? 'is-active' : ''}
                  onClick={() => setRange(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <button type="button" className="pv-btn pv-btn-secondary">Export CSV</button>
            <button type="button" className="pv-btn pv-btn-primary">Deploy</button>
          </div>
        </header>

        <section className="pv-kpi-grid" aria-label="Key metrics">
          {METRICS.map((metric) => (
            <article className="pv-kpi-card" key={metric.label}>
              <span className="pv-meta">{metric.label}</span>
              <strong>{metric.value}</strong>
              <span className="pv-kpi-delta">{metric.delta} · {range}</span>
            </article>
          ))}
        </section>

        <section className="pv-dash-panels">
          <article className="pv-card pv-chart-card">
            <div className="pv-section-head">
              <h4>Throughput by day</h4>
              <span className="pv-meta">Direct vs cached ({range})</span>
            </div>
            <div className="pv-bar-chart" role="img" aria-label="Weekly throughput bar chart">
              {CHART_BARS.map((bar) => (
                <div className="pv-bar-col" key={bar.day}>
                  <div className="pv-bar-pair">
                    <span className="pv-bar-primary" style={{ height: `${bar.primaryHeight}%` }} />
                    <span className="pv-bar-secondary" style={{ height: `${bar.secondaryHeight}%` }} />
                  </div>
                  <span className="pv-meta">{bar.day}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="pv-card pv-table-card">
            <div className="pv-section-head">
              <h4>Active services</h4>
              <span className="pv-meta">4 services</span>
            </div>
            <table className="pv-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Region</th>
                  <th>p95</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {SERVICE_TABLE.map((row) => (
                  <tr key={row.service}>
                    <td className="pv-code-cell">{row.service}</td>
                    <td>{row.region}</td>
                    <td className="pv-num-cell">{row.latency}</td>
                    <td>
                      <span className={`pv-status${row.status === 'Degraded' ? ' is-warn' : ''}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
        </section>
      </div>
    </div>
  )
}

export default SaasDashboardPreview