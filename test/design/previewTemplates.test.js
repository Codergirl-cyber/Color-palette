import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

import presets from '../../src/data/presets.json' with { type: 'json' }
import { PREVIEW_CONTEXT_META } from '../../src/components/previews/previewMeta.js'

const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

const PREVIEW_FILES = [
  'src/components/WebsitePreview.jsx',
  'src/components/previews/LandingPagePreview.jsx',
  'src/components/previews/SaasDashboardPreview.jsx',
  'src/components/previews/EcommercePreview.jsx',
  'src/components/previews/PortfolioPreview.jsx',
  'src/components/previews/BlogPreview.jsx',
  'src/components/previews/StudentProjectPreview.jsx',
]

test('defines distinct preview metadata and template mappings for every project context', () => {
  const metaKeys = Object.keys(PREVIEW_CONTEXT_META)
  assert.deepEqual(metaKeys.sort(), [...presets.projectContexts].sort())

  const domains = new Set()
  const labels = new Set()
  for (const context of presets.projectContexts) {
    const entry = PREVIEW_CONTEXT_META[context]
    assert.ok(entry.domain.length > 3)
    assert.ok(entry.label.length > 3)
    domains.add(entry.domain)
    labels.add(entry.label)
  }

  assert.equal(domains.size, presets.projectContexts.length)
  assert.equal(labels.size, presets.projectContexts.length)

  const routerContent = readFileSync(
    resolve(ROOT_DIR, 'src/components/WebsitePreview.jsx'),
    'utf8'
  )
  for (const context of presets.projectContexts) {
    assert.ok(
      routerContent.includes(`'${context}'`) || routerContent.includes(`${context}:`),
      `WebsitePreview.jsx should map context "${context}"`
    )
  }
})

test('preview templates do not hardcode HEX colors or inline font-family declarations', () => {
  for (const relativePath of PREVIEW_FILES) {
    const content = readFileSync(resolve(ROOT_DIR, relativePath), 'utf8')
    const isRouter = relativePath.endsWith('WebsitePreview.jsx')

    if (!isRouter) {
      assert.doesNotMatch(
        content,
        /#[0-9a-fA-F]{3,8}\b/,
        `${relativePath} should not contain hardcoded HEX colors`
      )
    }

    assert.doesNotMatch(
      content,
      /fontFamily\s*:/,
      `${relativePath} should rely on CSS typography variables instead of inline fontFamily`
    )
  }
})
