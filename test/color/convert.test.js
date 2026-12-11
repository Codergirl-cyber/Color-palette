import test from 'node:test'
import assert from 'node:assert/strict'

import {
  hexToOklch,
  hexToRgb,
  isValidHex,
  normalizeHex,
  rgbToHex,
  validateOklch,
} from '../../src/utils/color/convert.js'
import {
  GAMUT_TOLERANCE,
  gamutMapOklch,
  isLinearRgbInSrgbGamut,
  isOklchInSrgbGamut,
  oklchToHex,
  oklchToHexGamutMapped,
} from '../../src/utils/color/gamut.js'

function circularHueDistance(a, b) {
  const direct = Math.abs(a - b)
  return Math.min(direct, 360 - direct)
}

test('validates valid and invalid HEX inputs', () => {
  assert.equal(isValidHex('#1a2B3c'), true)
  assert.equal(isValidHex('1a2B3c'), true)
  assert.equal(isValidHex('#abc'), true)
  assert.equal(isValidHex('abc'), true)
  assert.equal(isValidHex('#12'), false)
  assert.equal(isValidHex('#gg00aa'), false)
  assert.equal(isValidHex(null), false)
  assert.equal(normalizeHex('#abc'), '#AABBCC')
  assert.throws(() => normalizeHex('#12'), TypeError)
})

test('converts HEX to RGB and RGB to HEX in round trips', () => {
  assert.deepEqual(hexToRgb('#FF8000'), { r: 255, g: 128, b: 0 })
  assert.equal(rgbToHex(255, 128, 0), '#FF8000')
  assert.equal(rgbToHex({ r: 0, g: 64, b: 255 }), '#0040FF')
  assert.throws(() => rgbToHex(256, 0, 0), RangeError)
  assert.throws(() => rgbToHex(1.5, 0, 0), RangeError)
})

test('round trips representative OKLCH values within tolerance', () => {
  const samples = ['#000000', '#FFFFFF', '#FF0000', '#0061BE', '#527C78']

  for (const hex of samples) {
    const oklch = hexToOklch(hex)
    const roundTrip = oklchToHex(oklch)
    const original = hexToRgb(hex)
    const result = hexToRgb(roundTrip)

    assert.ok(Math.abs(original.r - result.r) <= 2, `${hex} red round trip`)
    assert.ok(Math.abs(original.g - result.g) <= 2, `${hex} green round trip`)
    assert.ok(Math.abs(original.b - result.b) <= 2, `${hex} blue round trip`)

    const returned = hexToOklch(roundTrip)
    assert.ok(Math.abs(oklch.l - returned.l) <= 0.002)
    assert.ok(Math.abs(oklch.c - returned.c) <= 0.002)
    if (oklch.c > 0.01) {
      assert.ok(circularHueDistance(oklch.h, returned.h) <= 1)
    }
  }
})

test('validates OKLCH edge values', () => {
  assert.equal(validateOklch({ l: 0.5, c: 0.2, h: 180 }), true)
  assert.throws(() => validateOklch({ l: -0.1, c: 0.2, h: 180 }), RangeError)
  assert.throws(() => validateOklch({ l: 0.5, c: -1, h: 180 }), RangeError)
  assert.throws(() => validateOklch({ l: 0.5, c: 0.2, h: 360 }), RangeError)
  assert.throws(() => validateOklch({ l: 0.5, c: 0.2, h: Number.NaN }), RangeError)
})

test('detects and explicitly maps sRGB gamut edge cases', () => {
  assert.equal(isLinearRgbInSrgbGamut({ r: 0, g: 0, b: 0 }), true)
  assert.equal(isLinearRgbInSrgbGamut({ r: 1, g: 1, b: 1 }), true)
  assert.equal(isLinearRgbInSrgbGamut({ r: -GAMUT_TOLERANCE / 2, g: 0.5, b: 1 }), true)
  assert.equal(isLinearRgbInSrgbGamut({ r: 1.0001, g: 0.5, b: 0 }), false)

  const outOfGamut = { l: 0.5, c: 0.4, h: 30 }
  assert.equal(isOklchInSrgbGamut(outOfGamut), false)
  assert.throws(() => oklchToHex(outOfGamut), RangeError)

  const mapped = gamutMapOklch(outOfGamut)
  assert.ok(mapped.c < outOfGamut.c)
  assert.equal(mapped.l, outOfGamut.l)
  assert.equal(mapped.h, outOfGamut.h)
  assert.equal(isOklchInSrgbGamut(mapped), true)

  const mappedHex = oklchToHexGamutMapped(outOfGamut)
  assert.equal(isValidHex(mappedHex), true)
})
