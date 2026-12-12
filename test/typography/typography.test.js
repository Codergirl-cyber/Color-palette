import test from 'node:test'
import assert from 'node:assert/strict'

import pairingDataset from '../../src/data/fontPairings.json' with { type: 'json' }
import presets from '../../src/data/presets.json' with { type: 'json' }
import {
  createTypographyTokens,
  getPairingsForContext,
} from '../../src/utils/typography/typography.js'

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
