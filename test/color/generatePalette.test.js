import test from 'node:test'
import assert from 'node:assert/strict'

import {
  generatePalette,
  getDefaultSeedColor,
  SCHEME_HUE_OFFSETS,
} from '../../src/utils/color/generatePalette.js'
import { getContrastRatio, getReadableInk } from '../../src/utils/color/contrast.js'
import { hexToOklch, isValidHex, oklchToOklab } from '../../src/utils/color/convert.js'
import { isOklchInSrgbGamut } from '../../src/utils/color/gamut.js'
import presets from '../../src/data/presets.json' with { type: 'json' }

function circularHueDistance(first, second) {
  const distance = Math.abs(first - second)
  return Math.min(distance, 360 - distance)
}

function generate(seed, scheme = 'analogous', designContext = 'saas-dashboard') {
  return generatePalette({ seed, scheme, designContext })
}

test('preserves the seed as primary and returns a deterministic semantic palette', () => {
  const first = generate('#1267AB')
  const second = generate('#1267AB')

  assert.deepEqual(first, second)
  assert.equal(first.seed, '#1267AB')
  for (const variant of Object.values(first.variants)) {
    assert.deepEqual(Object.keys(variant).sort(), [
      'accent',
      'background',
      'border',
      'mutedText',
      'primary',
      'secondary',
      'surface',
      'text',
    ])
    assert.equal(variant.primary.hex, '#1267AB')
  }
})

test('different seeds produce different palettes', () => {
  assert.notDeepEqual(generate('#1267AB'), generate('#AB3212'))
})

test('exposes every researched scheme hue offset', () => {
  for (const [scheme, expectedOffsets] of Object.entries(SCHEME_HUE_OFFSETS)) {
    const palette = generate('#1267AB', scheme)
    assert.deepEqual(
      palette.schemeColors.map(({ offset }) => offset),
      expectedOffsets
    )
    for (const { offset, color } of palette.schemeColors) {
      const actualHue = color.oklch.h
      const expectedHue = (hexToOklch('#1267AB').h + offset + 360) % 360
      assert.ok(
        circularHueDistance(actualHue, expectedHue) < 1,
        `${scheme} offset ${offset} should retain its hue relationship`
      )
    }
  }
})

test('returns HEX and in-gamut OKLCH for every scheme and seed edge case', () => {
  for (const seed of ['#E13B12', '#000000', '#FFFFFF', '#777777']) {
    for (const scheme of Object.keys(SCHEME_HUE_OFFSETS)) {
      const palette = generate(seed, scheme)
      const colors = [
        ...palette.schemeColors.map(({ color }) => color),
        ...Object.values(palette.variants).flatMap((variant) => Object.values(variant)),
      ]

      for (const color of colors) {
        assert.equal(isValidHex(color.hex), true, `${seed} ${scheme} HEX`)
        assert.equal(isOklchInSrgbGamut(color.oklch), true, `${seed} ${scheme} gamut`)
      }
    }
  }
})

test('returns distinguishable light and dark variants', () => {
  const { light, dark } = generate('#1267AB').variants
  assert.notEqual(light.background.hex, dark.background.hex)
  assert.ok(light.background.oklch.l > dark.background.oklch.l)
  assert.ok(light.text.oklch.l < dark.text.oklch.l)
})

test('uses context to change recommendation colors while preserving seed and metadata', () => {
  const dashboard = generate('#1267AB', 'triadic', 'saas-dashboard')
  const portfolio = generate('#1267AB', 'triadic', 'portfolio')

  assert.equal(dashboard.designContext, 'saas-dashboard')
  assert.equal(portfolio.designContext, 'portfolio')
  assert.notDeepEqual(dashboard.variants, portfolio.variants)
  assert.equal(dashboard.variants.light.primary.hex, '#1267AB')
  assert.equal(portfolio.variants.light.primary.hex, '#1267AB')
})

test('normalizes short HEX seeds without changing their color', () => {
  const palette = generate('#abc')
  assert.equal(palette.seed, '#AABBCC')
  assert.equal(palette.variants.light.primary.hex, '#AABBCC')
})

test('rejects invalid seeds, unsupported schemes, and missing context', () => {
  assert.throws(() => generate('not-hex'), TypeError)
  assert.throws(() => generate('#123456', 'monochromatic'), RangeError)
  assert.throws(
    () => generatePalette({ seed: '#123456', scheme: 'analogous' }),
    TypeError
  )
  assert.throws(
    () => generatePalette({ seed: '#123456', scheme: 'analogous', designContext: ' ' }),
    TypeError
  )
})

function labDistance(first, second) {
  const lab1 = oklchToOklab(first.oklch)
  const lab2 = oklchToOklab(second.oklch)
  return Math.hypot(lab1.L - lab2.L, lab1.a - lab2.a, lab1.b - lab2.b)
}

test('derives distinct default seed colors across moods, contexts, schemes, and variations', () => {
  const calmLanding = getDefaultSeedColor({
    mood: 'calm',
    designContext: 'landing-page',
    scheme: 'analogous',
    variationIndex: 0,
  })
  const boldLanding = getDefaultSeedColor({
    mood: 'bold',
    designContext: 'landing-page',
    scheme: 'analogous',
    variationIndex: 0,
  })
  const calmVariation = getDefaultSeedColor({
    mood: 'calm',
    designContext: 'landing-page',
    scheme: 'analogous',
    variationIndex: 1,
  })
  const calmDashboard = getDefaultSeedColor({
    mood: 'calm',
    designContext: 'saas-dashboard',
    scheme: 'triadic',
    variationIndex: 0,
  })

  for (const hex of [calmLanding, boldLanding, calmVariation, calmDashboard]) {
    assert.equal(isValidHex(hex), true)
  }
  assert.notEqual(calmLanding, boldLanding)
  assert.notEqual(calmLanding, calmVariation)
  assert.notEqual(calmLanding, calmDashboard)
})

test('separates primary, secondary, and accent roles and preserves text contrast', () => {
  for (const mood of presets.moods) {
    for (const designContext of presets.projectContexts) {
      for (const scheme of Object.keys(SCHEME_HUE_OFFSETS)) {
        const seed = getDefaultSeedColor({ mood, designContext, scheme })
        const palette = generatePalette({
          seed,
          scheme,
          designContext,
          mood,
        })

        for (const variant of Object.values(palette.variants)) {
          assert.ok(
            labDistance(variant.primary, variant.secondary) >= 0.1,
            `${mood} ${designContext} ${scheme} primary and secondary must be visually distinct`
          )
          assert.ok(
            labDistance(variant.primary, variant.accent) >= 0.1,
            `${mood} ${designContext} ${scheme} primary and accent must be visually distinct`
          )
          assert.ok(
            labDistance(variant.secondary, variant.accent) >= 0.1,
            `${mood} ${designContext} ${scheme} secondary and accent must be visually distinct`
          )
          assert.ok(
            getContrastRatio(variant.text.hex, variant.background.hex) >= 7,
            `${mood} ${designContext} ${scheme} text on background should meet AAA`
          )
          assert.ok(
            getContrastRatio(variant.text.hex, variant.surface.hex) >= 7,
            `${mood} ${designContext} ${scheme} text on surface should meet AAA`
          )
          assert.ok(
            getContrastRatio(variant.mutedText.hex, variant.surface.hex) >= 4.5,
            `${mood} ${designContext} ${scheme} muted text on surface should meet AA`
          )
          assert.ok(
            getContrastRatio(variant.mutedText.hex, variant.background.hex) >= 4.5,
            `${mood} ${designContext} ${scheme} muted text on background should meet AA`
          )
          assert.ok(
            getContrastRatio(variant.border.hex, variant.surface.hex) >= 3,
            `${mood} ${designContext} ${scheme} border on surface should meet 3:1`
          )
          assert.ok(
            getContrastRatio(variant.border.hex, variant.background.hex) >= 3,
            `${mood} ${designContext} ${scheme} border on background should meet 3:1`
          )
          assert.ok(
            labDistance(variant.background, variant.surface) >= 0.02,
            `${mood} ${designContext} ${scheme} surfaces should remain distinguishable`
          )
          const buttonInks = [
            getReadableInk(variant.primary.hex, [
              variant.background.hex,
              variant.text.hex,
              '#FFFFFF',
              '#111614',
              '#000000',
            ]),
            getReadableInk(variant.secondary.hex, [
              variant.text.hex,
              variant.background.hex,
              '#111614',
              '#000000',
              '#FFFFFF',
            ]),
            getReadableInk(variant.accent.hex, [
              variant.background.hex,
              variant.text.hex,
              '#FFFFFF',
              '#111614',
              '#000000',
            ]),
          ]
          for (const [index, fill] of [
            variant.primary,
            variant.secondary,
            variant.accent,
          ].entries()) {
            assert.ok(
              getContrastRatio(buttonInks[index], fill.hex) >= 4.5,
              `${mood} ${designContext} ${scheme} button label should meet AA`
            )
          }
        }
      }
    }
  }
})

test('all moods and contexts influence fixed manual-seed recommendations', () => {
  const palettesByMood = presets.moods.map((mood) => generatePalette({
    seed: '#52645A',
    scheme: 'analogous',
    designContext: 'landing-page',
    mood,
  }))
  const palettesByContext = presets.projectContexts.map((designContext) => generatePalette({
    seed: '#52645A',
    scheme: 'analogous',
    designContext,
    mood: 'calm',
  }))

  assert.equal(new Set(palettesByMood.map(({ variants }) => JSON.stringify(variants))).size, presets.moods.length)
  assert.equal(new Set(palettesByContext.map(({ variants }) => JSON.stringify(variants))).size, presets.projectContexts.length)
})

test('explains the chosen harmony, mood, context, and semantic role intent', () => {
  const palette = generatePalette({
    seed: '#52645A',
    scheme: 'complementary',
    designContext: 'ecommerce',
    mood: 'bold',
  })

  assert.match(palette.explanation.harmony, /opposing hue/)
  assert.match(palette.explanation.mood, /chroma/)
  assert.match(palette.explanation.context, /purchase actions/)
  assert.match(palette.explanation.roles.primary, /Main brand/)
  assert.match(palette.explanation.roles.secondary, /Supporting/)
  assert.match(palette.explanation.roles.accent, /focal emphasis/)
})

test('role hues follow each researched scheme while retaining a distinct hierarchy', () => {
  const expectedRoleOffsets = {
    analogous: [30, -30],
    complementary: [0, 180],
    triadic: [120, 240],
    'split-complementary': [150, 210],
    'tetradic-square': [90, 180],
    'tetradic-rectangle': [60, 180],
  }

  for (const scheme of Object.keys(SCHEME_HUE_OFFSETS)) {
    const palette = generatePalette({
      seed: '#1267AB',
      scheme,
      designContext: 'landing-page',
      mood: 'calm',
    })
    const seedHue = hexToOklch('#1267AB').h
    const secondaryHue = palette.variants.light.secondary.oklch.h
    const accentHue = palette.variants.light.accent.oklch.h

    for (const [actualHue, offset] of [
      [secondaryHue, expectedRoleOffsets[scheme][0]],
      [accentHue, expectedRoleOffsets[scheme][1]],
    ]) {
      assert.ok(
        circularHueDistance(actualHue, (seedHue + offset + 360) % 360) < 2,
        `${scheme} role hue should follow its harmony offset`
      )
    }
  }
})

test('variationIndex generates new role variations for a fixed manual seed', () => {
  const first = generatePalette({
    seed: '#2A6F68',
    scheme: 'analogous',
    designContext: 'portfolio',
    mood: 'calm',
    variationIndex: 0,
  })
  const second = generatePalette({
    seed: '#2A6F68',
    scheme: 'analogous',
    designContext: 'portfolio',
    mood: 'calm',
    variationIndex: 1,
  })

  assert.equal(first.variants.light.primary.hex, '#2A6F68')
  assert.equal(second.variants.light.primary.hex, '#2A6F68')
  assert.notEqual(
    first.variants.light.secondary.hex,
    second.variants.light.secondary.hex
  )
})

test('manual-seed regeneration yields deterministic distinct role variants', () => {
  const variants = Array.from({ length: 36 }, (_, variationIndex) => {
    const palette = generatePalette({
      seed: '#2A6F68',
      scheme: 'analogous',
      designContext: 'portfolio',
      mood: 'calm',
      variationIndex,
    })
    assert.equal(palette.variants.light.primary.hex, '#2A6F68')
    return [
      palette.variants.light.secondary.hex,
      palette.variants.light.accent.hex,
      palette.variants.dark.secondary.hex,
      palette.variants.dark.accent.hex,
    ].join(':')
  })

  assert.equal(new Set(variants).size, variants.length)
})

test('manual edge seeds retain semantic separation and contrast across schemes', () => {
  for (const seed of ['#000000', '#FFFFFF', '#777777', '#E13B12']) {
    for (const scheme of Object.keys(SCHEME_HUE_OFFSETS)) {
      const palette = generatePalette({
        seed,
        scheme,
        designContext: 'saas-dashboard',
        mood: 'minimal',
      })

      assert.equal(palette.seed, seed)
      for (const variant of Object.values(palette.variants)) {
        assert.ok(labDistance(variant.primary, variant.secondary) >= 0.1)
        assert.ok(labDistance(variant.primary, variant.accent) >= 0.1)
        assert.ok(labDistance(variant.secondary, variant.accent) >= 0.1)
        assert.ok(getContrastRatio(variant.text.hex, variant.background.hex) >= 7)
        assert.ok(getContrastRatio(variant.text.hex, variant.surface.hex) >= 7)
        assert.ok(getContrastRatio(variant.mutedText.hex, variant.background.hex) >= 4.5)
        assert.ok(getContrastRatio(variant.mutedText.hex, variant.surface.hex) >= 4.5)
      }
    }
  }
})

test('automatic seed regeneration cycles through distinct curated candidates', () => {
  const seeds = Array.from({ length: 36 }, (_, variationIndex) => getDefaultSeedColor({
    mood: 'calm',
    designContext: 'portfolio',
    scheme: 'analogous',
    variationIndex,
  }))

  assert.ok(seeds.every((seed) => isValidHex(seed)))
  assert.equal(new Set(seeds).size, seeds.length)
})
