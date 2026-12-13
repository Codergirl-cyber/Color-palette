import test from 'node:test'
import assert from 'node:assert/strict'

import {
  getContrastRatio,
  getContrastResult,
  getRelativeLuminance,
  getReadableInk,
  isLargeText,
  srgbChannelToRelativeLuminance,
} from '../../src/utils/color/contrast.js'

test('calculates exact relative luminance for black and white', () => {
  assert.equal(getRelativeLuminance('#000000'), 0)
  assert.equal(getRelativeLuminance('#FFFFFF'), 1)
  assert.equal(srgbChannelToRelativeLuminance(0), 0)
  assert.ok(Math.abs(srgbChannelToRelativeLuminance(255) - 1) < 1e-12)
})

test('calculates 21:1 for black and white and 1:1 for identical colors', () => {
  assert.ok(Math.abs(getContrastRatio('#000000', '#FFFFFF') - 21) < 1e-12)
  assert.ok(Math.abs(getContrastRatio('#527C78', '#527C78') - 1) < 1e-12)
})

test('throws for invalid contrast inputs', () => {
  assert.throws(() => getRelativeLuminance('#gggggg'), TypeError)
  assert.throws(() => getRelativeLuminance(null), TypeError)
  assert.throws(() => getContrastRatio('#000000', '#12345'), TypeError)
  assert.throws(() => srgbChannelToRelativeLuminance(256), RangeError)
})

test('classifies normal and large text correctly', () => {
  assert.equal(isLargeText({ fontSizePx: 23.99, isBold: false }), false)
  assert.equal(isLargeText({ fontSizePx: 24, isBold: false }), true)
  assert.equal(isLargeText({ fontSizePx: 18.65, isBold: true }), false)
  assert.equal(isLargeText({ fontSizePx: 18.66, isBold: true }), true)
  assert.throws(() => isLargeText({ fontSizePx: 0 }), RangeError)
})

test('returns AA and AAA text results', () => {
  const aaa = getContrastResult({
    foregroundHex: '#000000',
    backgroundHex: '#FFFFFF',
    fontSizePx: 16,
  })
  assert.equal(aaa.level, 'AAA')
  assert.equal(aaa.threshold, 4.5)
  assert.equal(aaa.aaaThreshold, 7)
  assert.equal(aaa.passesAA, true)
  assert.equal(aaa.passesAAA, true)

  const fail = getContrastResult({
    foregroundHex: '#777777',
    backgroundHex: '#FFFFFF',
    fontSizePx: 16,
  })
  assert.equal(fail.level, 'FAIL')
  assert.equal(fail.passesAA, false)
  assert.equal(fail.passesAAA, false)

  const large = getContrastResult({
    foregroundHex: '#777777',
    backgroundHex: '#FFFFFF',
    fontSizePx: 24,
  })
  assert.equal(large.threshold, 3)
  assert.equal(large.passesAA, true)
})

test('applies the 3:1 threshold to UI and graphics', () => {
  for (const elementType of ['ui', 'graphic']) {
    const result = getContrastResult({
      foregroundHex: '#777777',
      backgroundHex: '#FFFFFF',
      elementType,
    })
    assert.equal(result.threshold, 3)
    assert.equal(result.passesAA, true)
    assert.equal(result.passesAAA, false)
  }

  const fail = getContrastResult({
    foregroundHex: '#CCCCCC',
    backgroundHex: '#FFFFFF',
    elementType: 'ui',
  })
  assert.equal(fail.level, 'FAIL')
  assert.equal(fail.passesAA, false)

  assert.throws(() => getContrastResult({
    foregroundHex: '#000000',
    backgroundHex: '#FFFFFF',
    elementType: 'unknown',
  }), RangeError)
})

test('selects a foreground that meets normal-text contrast when available', () => {
  const ink = getReadableInk('#83792E', [
    '#F9FAFF',
    '#101118',
    '#FFFFFF',
    '#111614',
    '#000000',
  ])
  assert.ok(getContrastRatio(ink, '#83792E') >= 4.5)
  assert.throws(() => getReadableInk('#FFFFFF', []), TypeError)
})
