import { useState } from 'react'

const TOPICS = ['All', 'Typography', 'Color', 'Systems']

const ARTICLES = [
  {
    topic: 'Typography',
    date: 'Dec 8, 2026',
    readTime: '6 min read',
    title: 'How to set comfortable rhythm in long-form writing',
    excerpt: 'A narrow line length and consistent spacing do more for readability than any decorative styling.',
  },
  {
    topic: 'Color',
    date: 'Nov 24, 2026',
    readTime: '5 min read',
    title: 'Tinted neutrals for layered interfaces',
    excerpt: 'Slightly tinted backgrounds and thin borders separate surfaces without heavy shadows.',
  },
  {
    topic: 'Systems',
    date: 'Nov 11, 2026',
    readTime: '7 min read',
    title: 'Eight color roles are enough for most interfaces',
    excerpt: 'Splitting background, surface, border, text and action colors keeps light and dark modes predictable.',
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
          <span>Issue 18</span>
          <span>Notes on typography, color and interface design</span>
          <span>Winter 2026</span>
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
          <span className="pv-kicker">Featured essay</span>
          <h3>Readable defaults outlast visual trends.</h3>
          <p className="pv-lead">
            Most interface fatigue comes from crowded hierarchy and faint secondary text, not from a lack of visual effects.
          </p>
          <div className="pv-blog-byline">
            <span>By Clara Lindqvist</span>
            <span>·</span>
            <span>8 min read</span>
          </div>
          <div className="pv-btn-row">
            <button type="button" className="pv-btn pv-btn-primary">
              Read essay <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              className="pv-btn pv-btn-secondary"
              onClick={() => setSavedFeature((prev) => !prev)}
            >
              {savedFeature ? 'Saved' : 'Save for later'}
            </button>
          </div>
        </div>
        <aside className="pv-card pv-blog-pullquote">
          <span className="pv-card-eyebrow">Excerpt</span>
          <blockquote>
            “Good typography lets the reader move from headline to paragraph without noticing the typography.”
          </blockquote>
        </aside>
      </article>

      <div className="pv-blog-body-grid">
        <section className="pv-blog-list" aria-label="Recent articles">
          <div className="pv-section-head">
            <h4>{selectedTopic === 'All' ? 'Latest articles' : `${selectedTopic} essays`}</h4>
            <span>{filteredArticles.length} {filteredArticles.length === 1 ? 'article' : 'articles'}</span>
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
            <span className="pv-card-eyebrow">Newsletter</span>
            <h5>Get new articles by email</h5>
            <p>One short email every two weeks on typography, color and interface design.</p>
            <div className="pv-subscribe-row">
              <span className="pv-input-mock">you@example.com</span>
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

export default BlogPreview