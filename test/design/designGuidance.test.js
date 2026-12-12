import test from 'node:test'
import assert from 'node:assert/strict'

import fontPairings from '../../src/data/fontPairings.json' with { type: 'json' }
import presets from '../../src/data/presets.json' with { type: 'json' }
import { generatePalette } from '../../src/utils/color/generatePalette.js'
import { createTypographyTokens } from '../../src/utils/typography/typography.js'
import { getDesignGuidance } from '../../src/utils/design/designGuidance.js'

function getGuidance(context, pairing = fontPairings.items[0]) {
  return getDesignGuidance({
    palette: generatePalette({
      seed: '#527C78',
      scheme: 'analogous',
      designContext: context,
    }).variants.light,
    projectContext: context,
    mood: 'calm',
    pairing,
    typographyTokens: createTypographyTokens(pairing, presets.fallbackStacks),
    contextNotes: presets.contextNotes,
  })
}

test('returns actionable guidance for all design-system topics', () => {
  const guidance = getGuidance('landing-page')
  const ids = guidance.map(({ id }) => id)

  assert.deepEqual(ids, [
    'semantic-colors',
    'spacing',
    'typography',
    'surfaces',
    'radii',
    'density',
    'generic-patterns',
  ])
  assert.ok(guidance.every(({ recommendation }) => recommendation.length > 20))
  assert.equal(guidance.find(({ id }) => id === 'generic-patterns').kind, 'review')
  assert.match(
    guidance.find(({ id }) => id === 'density').recommendation,
    /landing page/
  )
})

test('flags missing semantic roles and monospace body pairings as review guidance', () => {
  const pairing = fontPairings.items.find(({ id }) => id === 'FP-30')
  const guidance = getGuidance('saas-dashboard', pairing)
  const palette = generatePalette({
    seed: '#527C78',
    scheme: 'analogous',
    designContext: 'saas-dashboard',
  }).variants.light
  delete palette.secondary

  const incomplete = getDesignGuidance({
    palette,
    projectContext: 'saas-dashboard',
    mood: 'bold',
    pairing,
    typographyTokens: createTypographyTokens(pairing, presets.fallbackStacks),
    contextNotes: presets.contextNotes,
  })

  assert.match(
    guidance.find(({ id }) => id === 'typography').recommendation,
    /proportional body family/
  )
  assert.equal(incomplete.find(({ id }) => id === 'semantic-colors').kind, 'review')
  assert.match(
    incomplete.find(({ id }) => id === 'semantic-colors').recommendation,
    /secondary/
  )
})

test('describes the fallback path when no curated pairing matches', () => {
  const pairing = {
    headingFont: 'Georgia',
    bodyFont: 'system-ui',
    pairingType: 'Serif + Sans-Serif',
  }
  const guidance = getDesignGuidance({
    palette: generatePalette({
      seed: '#527C78',
      scheme: 'analogous',
      designContext: 'landing-page',
    }).variants.light,
    projectContext: 'landing-page',
    mood: 'calm',
    pairing: null,
    typographyTokens: createTypographyTokens(pairing, presets.fallbackStacks),
    contextNotes: presets.contextNotes,
  })

  assert.match(
    guidance.find(({ id }) => id === 'typography').recommendation,
    /No curated pairing matches/
  )
})

test('requires a valid palette, context, mood, and body typography tokens', () => {
  assert.throws(() => getDesignGuidance(), TypeError)
  assert.throws(
    () => getDesignGuidance({
      palette: {},
      projectContext: '',
      mood: 'calm',
      typographyTokens: { roles: { body: {} } },
      contextNotes: {},
    }),
    TypeError
  )
})
