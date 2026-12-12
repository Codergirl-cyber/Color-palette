import test from 'node:test'
import assert from 'node:assert/strict'

import {
  generatePalette,
  SCHEME_HUE_OFFSETS,
} from '../../src/utils/color/generatePalette.js'
import { hexToOklch, isValidHex } from '../../src/utils/color/convert.js'
import { isOklchInSrgbGamut } from '../../src/utils/color/gamut.js'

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

test('retains design context without using it to change generated colors', () => {
  const dashboard = generate('#1267AB', 'triadic', 'saas-dashboard')
  const portfolio = generate('#1267AB', 'triadic', 'portfolio')

  assert.equal(dashboard.designContext, 'saas-dashboard')
  assert.equal(portfolio.designContext, 'portfolio')
  assert.deepEqual(dashboard.variants, portfolio.variants)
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
