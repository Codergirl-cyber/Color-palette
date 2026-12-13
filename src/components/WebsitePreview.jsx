import { getReadableInk } from '../utils/color/contrast.js'
import { PREVIEW_CONTEXT_META } from './previews/previewMeta.js'
import { LandingPagePreview } from './previews/LandingPagePreview.jsx'
import { SaasDashboardPreview } from './previews/SaasDashboardPreview.jsx'
import { EcommercePreview } from './previews/EcommercePreview.jsx'
import { PortfolioPreview } from './previews/PortfolioPreview.jsx'
import { BlogPreview } from './previews/BlogPreview.jsx'
import { StudentProjectPreview } from './previews/StudentProjectPreview.jsx'

const PREVIEW_COMPONENTS = Object.freeze({
  'landing-page': LandingPagePreview,
  'saas-dashboard': SaasDashboardPreview,
  ecommerce: EcommercePreview,
  portfolio: PortfolioPreview,
  blog: BlogPreview,
  'student-project': StudentProjectPreview,
})

export function WebsitePreview({
  palette,
  designContext,
  mood,
  schemeLabel,
  pairing,
  classification,
}) {
  const activeTemplate = PREVIEW_CONTEXT_META[designContext] ?? PREVIEW_CONTEXT_META['landing-page']
  const TemplateComponent = PREVIEW_COMPONENTS[designContext] ?? LandingPagePreview

  const primaryInk = getReadableInk(palette.primary.hex, [
    palette.background.hex,
    palette.text.hex,
    '#FFFFFF',
    '#111614',
    '#000000',
  ])
  const secondaryInk = getReadableInk(palette.secondary.hex, [
    palette.text.hex,
    palette.background.hex,
    '#111614',
    '#000000',
    '#FFFFFF',
  ])
  const accentInk = getReadableInk(palette.accent.hex, [
    palette.background.hex,
    palette.text.hex,
    '#FFFFFF',
    '#111614',
    '#000000',
  ])

  const previewStyle = {
    '--preview-ink': palette.text.hex,
    '--preview-primary': palette.primary.hex,
    '--preview-primary-ink': primaryInk,
    '--preview-soft': palette.secondary.hex,
    '--preview-soft-ink': secondaryInk,
    '--preview-warm': palette.accent.hex,
    '--preview-warm-ink': accentInk,
    '--preview-paper': palette.background.hex,
    '--preview-surface': palette.surface.hex,
    '--preview-muted': palette.mutedText.hex,
    '--preview-border': palette.border.hex,
  }

  return (
    <div className="preview-frame" style={previewStyle} data-preview-context={designContext}>
      <div className="preview-browser">
        <div className="browser-dots" aria-hidden="true"><i /><i /><i /></div>
        <span className="browser-address">{activeTemplate.domain}</span>
        <span className="browser-meta">
          {pairing ? `${pairing.headingFont} + ${pairing.bodyFont}` : 'Fallback type'}
        </span>
      </div>

      <TemplateComponent />

      <div className="preview-footer">
        <span>
          {activeTemplate.label} · {mood} · {schemeLabel} · {classification?.detailedClassification ?? 'Fallback stacks'}
        </span>
        <span>
          BG {palette.background.hex} · Surface {palette.surface.hex} · Primary {palette.primary.hex} · Secondary {palette.secondary.hex} · Accent {palette.accent.hex}
        </span>
      </div>
    </div>
  )
}
