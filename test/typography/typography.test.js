import test from 'node:test'
import assert from 'node:assert/strict'

import pairingDataset from '../../src/data/fontPairings.json' with { type: 'json' }
import presets from '../../src/data/presets.json' with { type: 'json' }
import {
  createTypographyTokens,
  derivePairingClassification,
  getPairingsForContext,
} from '../../src/utils/typography/typography.js'
import { buildGoogleFontsUrl } from '../../src/utils/typography/fontLoader.js'

test('filters pairings by the selected project context', () => {
  for (const context of presets.projectContexts) {
    const pairings = getPairingsForContext(pairingDataset, context)
    assert.ok(pairings.length > 0, `${context} should have recommended pairings`)
    for (const pairing of pairings) {
      assert.ok(Array.isArray(pairing.recommendedCategories))
    }
  }

  assert.throws(
    () => getPairingsForContext(pairingDataset, 'unknown-project'),
    RangeError
  )
  assert.throws(() => getPairingsForContext({}, 'blog'), TypeError)
})

test('creates semantic responsive typography tokens with safe fallbacks', () => {
  const pairing = pairingDataset.items.find((item) => item.id === 'FP-01')
  const tokens = createTypographyTokens(pairing, presets.fallbackStacks)

  assert.deepEqual(Object.keys(tokens.roles).sort(), [
    'body',
    'bodyLead',
    'button',
    'caption',
    'code',
    'display',
    'h1',
    'h2',
    'h3',
    'h4',
    'metadata',
    'uiLabel',
  ])
  assert.match(tokens.roles.body.fontFamily, /Inter.*system-ui, Arial, sans-serif/)
  assert.match(tokens.roles.display.fontFamily, /Playfair Display.*Georgia, serif/)
  assert.equal(tokens.roles.body.fontSize, '1rem')
  assert.equal(tokens.roles.body.lineHeight, 1.5)
  assert.match(tokens.roles.display.fontSize, /^clamp\(/)
  assert.equal(tokens.cssVariables['--type-body-lead-size'], '1.125rem')
  assert.equal(tokens.cssVariables['--type-code-family'], presets.fallbackStacks.monospace)
})

test('keeps unverified font metadata explicit and does not invent font URLs', () => {
  const pairing = pairingDataset.items[0]
  const tokens = createTypographyTokens(pairing, presets.fallbackStacks)

  assert.equal(pairingDataset.fontMetadata.availability, 'unverified')
  assert.equal(tokens.fontMetadataVerified, false)
  assert.ok(!Object.values(tokens.cssVariables).some((value) => /https?:\/\//i.test(value)))
  assert.throws(
    () => createTypographyTokens(null, presets.fallbackStacks),
    TypeError
  )
})

test('uses a sans-serif fallback for sans-serif heading pairings', () => {
  const pairing = pairingDataset.items.find((item) => item.pairingType.startsWith('Sans'))
  const tokens = createTypographyTokens(pairing, presets.fallbackStacks)

  assert.match(tokens.roles.h1.fontFamily, /system-ui, Arial, sans-serif/)
})

test('derives pairing classification and applies recommended weights from font metadata', () => {
  const bebas = pairingDataset.items.find((item) => item.id === 'FP-21')
  const bebasTokens = createTypographyTokens(bebas, presets.fallbackStacks)
  const bebasMeta = derivePairingClassification(bebas)

  assert.equal(bebasMeta.classification, 'Display + Sans-Serif')
  assert.equal(bebasMeta.detailedClassification, 'Condensed Display + Humanist Sans')
  assert.equal(bebasTokens.roles.h1.fontWeight, 400)
  assert.equal(bebasTokens.cssVariables['--type-h1-weight'], '400')
  assert.equal(bebasTokens.roles.button.fontWeight, 500)

  const fraunces = pairingDataset.items.find((item) => item.id === 'FP-05')
  const bitter = pairingDataset.items.find((item) => item.id === 'FP-06')
  assert.notEqual(
    derivePairingClassification(fraunces).detailedClassification,
    derivePairingClassification(bitter).detailedClassification
  )

  const tech = pairingDataset.items.find((item) => item.id === 'FP-30')
  const techTokens = createTypographyTokens(tech, presets.fallbackStacks)
  assert.equal(techTokens.classification.classification, 'Sans-Serif + Monospace')
  assert.match(techTokens.roles.body.fontFamily, /ui-monospace, Consolas, monospace/)
})

test('builds Google Fonts stylesheet URL for web fonts and skips system fonts', () => {
  const url = buildGoogleFontsUrl({
    headingFont: 'Playfair Display',
    bodyFont: 'Inter',
    headingWeights: [600, 700],
    bodyWeights: [400, 500],
  })

  assert.match(url, /^https:\/\/fonts\.googleapis\.com\/css2\?/)
  assert.match(url, /Playfair\+Display:wght@600;700/)
  assert.match(url, /Inter:wght@400;500/)

  const systemOnly = buildGoogleFontsUrl({
    headingFont: 'Georgia',
    bodyFont: 'system-ui',
  })
  assert.equal(systemOnly, null)
})
