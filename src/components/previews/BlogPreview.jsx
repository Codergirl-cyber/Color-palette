import { useState } from 'react'

const TOPICS = ['All', 'Typography', 'Color', 'Systems']

const ARTICLES = [
  {
    topic: 'Typography',
    date: 'Dec 08, 2025',
    readTime: '6 min read',
    title: 'Setting comfortable rhythm across long-form essays',
    excerpt: 'Why pairing a constrained 65ch measure with deliberate section spacing matters more than decorative flourishes.',
  },
  {
    topic: 'Color',
    date: 'Nov 24, 2025',
    readTime: '5 min read',
    title: 'Beyond flat neutral grays in multi-surface layouts',
    excerpt: 'Subtle hue-tinted backgrounds and crisp hairline borders create quiet separation without heavy shadows.',
  },
  {
    topic: 'Systems',
    date: 'Nov 11, 2025',
    readTime: '7 min read',
    title: 'Why eight semantic color roles cover most interfaces',
    excerpt: 'Separating canvas, elevated surfaces, borders, and action roles keeps light and dark modes predictable.',
  },
]

export function BlogPreview() {
  const [selectedTopic, setSelectedTopic] = useState('All')
  const [savedFeature, setSavedFeature] = useState(false)

  const filteredArticles = selectedTopic === 'All'
    ? ARTICLES
    : ARTICLES.filter((article) => article.topic === selectedTopic)

  return (
    <div className="pv-shell pv-blog">
      <header className="pv-masthead">
        <div className="pv-masthead-meta">
          <span>ISSUE NO. 18</span>
          <span>NOTES ON DIGITAL CRAFT &amp; TYPOGRAPHY</span>
          <span>WINTER 2025</span>
        </div>
        <div className="pv-masthead-title">
          <span className="pv-wordmark">The Margin Notes<span className="pv-dot">.</span></span>
        </div>
        <nav className="pv-masthead-nav" aria-label="Blog topics">
          {TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              className={`pv-nav-btn${selectedTopic === topic ? ' is-active' : ''}`}
              onClick={() => setSelectedTopic(topic)}
            >
              {topic}
            </button>
          ))}
        </nav>
      </header>

      <article className="pv-blog-feature">
        <div className="pv-blog-feature-copy">
          <span className="pv-kicker">Featured Essay · Editorial Systems</span>
          <h3>Why readable defaults outlast visual trends.</h3>
          <p className="pv-lead">
            Most interface fatigue comes from crowded hierarchy and low-contrast supporting copy, not from missing visual effects.
          </p>
          <div className="pv-blog-byline">
            <span>By Clara Lindqvist</span>
            <span>·</span>
            <span>8 min read</span>
            <span>·</span>
            <span>65ch measure</span>
          </div>
          <div className="pv-btn-row">
            <button type="button" className="pv-btn pv-btn-primary">
              Read full essay <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              className="pv-btn pv-btn-secondary"
              onClick={() => setSavedFeature((prev) => !prev)}
            >
              {savedFeature ? 'Saved to reading list' : 'Save for later'}
            </button>
          </div>
        </div>
        <aside className="pv-card pv-blog-pullquote">
          <span className="pv-card-eyebrow">EXCERPT</span>
          <blockquote>
            “Good typography does not ask to be admired first; it lets the reader move cleanly from headline to paragraph without friction.”
          </blockquote>
        </aside>
      </article>

      <div className="pv-blog-body-grid">
        <section className="pv-blog-list" aria-label="Recent articles">
          <div className="pv-section-head">
            <h4>{selectedTopic === 'All' ? 'Recent dispatches' : `${selectedTopic} essays`}</h4>
            <span>{filteredArticles.length} entries</span>
          </div>
          {filteredArticles.map((article) => (
            <article className="pv-blog-entry" key={article.title}>
              <div className="pv-blog-entry-meta">
                <span className="pv-badge">{article.topic}</span>
                <span className="pv-meta">{article.date} · {article.readTime}</span>
              </div>
              <h5>{article.title}</h5>
              <p>{article.excerpt}</p>
            </article>
          ))}
        </section>

        <aside className="pv-blog-sidebar">
          <div className="pv-card">
            <span className="pv-card-eyebrow">NEWSLETTER</span>
            <h5>Sunday reading dispatch</h5>
            <p>One thoughtful note on web typography, color, and interface craft every two weeks.</p>
            <div className="pv-subscribe-row">
              <span className="pv-input-mock">reader@domain.com</span>
              <button type="button" className="pv-btn pv-btn-primary pv-btn-sm">
                Subscribe
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
