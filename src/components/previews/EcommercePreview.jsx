import { useState } from 'react'

const CATEGORIES = ['All', 'Tableware', 'Serving', 'Desk']

const PRODUCTS = [
  {
    id: 'cup',
    category: 'Tableware',
    name: 'Fluted Espresso Cup',
    spec: '110 ml · Raw stoneware',
    price: '$34',
    swatchRole: 'primary',
    tag: 'Bestseller',
  },
  {
    id: 'bowl',
    category: 'Serving',
    name: 'Low Stoneware Bowl',
    spec: '24 cm · Matte mineral glaze',
    price: '$56',
    swatchRole: 'soft',
    tag: 'Small batch',
  },
  {
    id: 'tray',
    category: 'Desk',
    name: 'Weighted Pen Tray',
    spec: 'Milled ash & ceramic',
    price: '$42',
    swatchRole: 'warm',
    tag: 'New release',
  },
]

export function EcommercePreview() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [cartCount, setCartCount] = useState(2)

  const visibleProducts = selectedCategory === 'All'
    ? PRODUCTS
    : PRODUCTS.filter((item) => item.category === selectedCategory)

  return (
    <div className="pv-shell pv-ecommerce">
      <div className="pv-store-strip">
        <span>AUTUMN BATCH · COMPLIMENTARY SHIPPING OVER $120</span>
        <span>STUDIO DISPATCH IN 2 DAYS</span>
      </div>

      <header className="pv-topbar">
        <span className="pv-wordmark">kiln&amp;loom<span className="pv-dot">.</span></span>
        <nav className="pv-nav" aria-label="Store categories">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`pv-nav-btn${selectedCategory === category ? ' is-active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </nav>
        <button
          type="button"
          className="pv-btn pv-btn-secondary"
          onClick={() => setCartCount((count) => count + 1)}
        >
          Bag ({cartCount})
        </button>
      </header>

      <section className="pv-store-hero">
        <div className="pv-store-hero-copy">
          <span className="pv-kicker">Collection 04 · Wheel-thrown</span>
          <h3>Everyday ceramic objects made for slow mornings.</h3>
          <p>
            Fired in small batches using unbleached stoneware clay and satin mineral glazes tested for daily kitchen use.
          </p>
          <div className="pv-btn-row">
            <button
              type="button"
              className="pv-btn pv-btn-primary"
              onClick={() => setCartCount((count) => count + 1)}
            >
              Shop featured set · $118
            </button>
            <button type="button" className="pv-btn pv-btn-secondary">
              Material &amp; care guide
            </button>
          </div>
        </div>

        <div className="pv-store-spotlight">
          <div className="pv-product-visual pv-visual-primary">
            <span className="pv-badge">EDITION 04</span>
            <span className="pv-visual-shape" />
          </div>
          <div className="pv-store-spotlight-meta">
            <strong>Pouring Carafe — $68</strong>
            <span>750 ml · Dishwasher safe glaze</span>
          </div>
        </div>
      </section>

      <section className="pv-store-catalog" aria-label="Product catalog">
        <div className="pv-section-head">
          <h4>{selectedCategory === 'All' ? 'Featured objects' : `${selectedCategory} pieces`}</h4>
          <span>{visibleProducts.length} items in stock</span>
        </div>

        <div className="pv-grid-3">
          {visibleProducts.map((product) => (
            <article className="pv-product-card" key={product.id}>
              <div className={`pv-product-visual pv-visual-${product.swatchRole}`}>
                <span className="pv-product-tag">{product.tag}</span>
                <span className="pv-visual-shape" />
              </div>
              <div className="pv-product-body">
                <div className="pv-product-title-row">
                  <h5>{product.name}</h5>
                  <strong className="pv-price">{product.price}</strong>
                </div>
                <p>{product.spec}</p>
                <div className="pv-btn-row">
                  <button
                    type="button"
                    className="pv-btn pv-btn-primary pv-btn-sm"
                    onClick={() => setCartCount((count) => count + 1)}
                  >
                    Add to bag
                  </button>
                  <button type="button" className="pv-btn pv-btn-ghost pv-btn-sm">
                    Details
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
