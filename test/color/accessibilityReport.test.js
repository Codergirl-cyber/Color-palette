import test from 'node:test'
import assert from 'node:assert/strict'

import {
  getContrastRatio,
} from '../../src/utils/color/contrast.js'
import {
  getPaletteAccessibilityReport,
} from '../../src/utils/color/accessibilityReport.js'

function paletteWith(colorRoles) {
  return Object.fromEntries(
    Object.entries(colorRoles).map(([role, hex]) => [role, { hex }])
  )
}

test('reports text and button contrast while exposing role-fill failures', () => {
  const palette = paletteWith({
    background: '#FFFFFF',
    surface: '#FFFFFF',
    text: '#000000',
    mutedText: '#333333',
    primary: '#00356F',
    accent: '#888888',
    border: '#777777',
    secondary: '#FFFFFF',
  })
  const report = getPaletteAccessibilityReport(palette)

  assert.equal(report.summary.total, 21)
  assert.equal(report.summary.aaFailed, 1)
  assert.equal(report.summary.aaaTotal, 11)
  assert.equal(report.summary.allPreviewChecksPass, false)
  assert.equal(report.checks.find(({ id }) => id === 'text-on-background').result.threshold, 4.5)
  assert.equal(report.checks.find(({ id }) => id === 'text-on-surface').result.passesAAA, true)
  assert.equal(report.checks.find(({ id }) => id === 'muted-text-on-background').result.passesAA, true)
  assert.equal(report.checks.find(({ id }) => id === 'large-text-on-background').result.threshold, 3)
  assert.equal(report.checks.find(({ id }) => id === 'large-text-on-surface').result.threshold, 3)
  assert.equal(report.checks.find(({ id }) => id === 'button-fill').result.threshold, 3)
  assert.equal(report.checks.find(({ id }) => id === 'button-label').result.passesAA, true)
  assert.equal(report.checks.find(({ id }) => id === 'accent-button-label').result.passesAA, true)
  assert.equal(report.checks.find(({ id }) => id === 'secondary-button-label').result.passesAA, true)
  assert.equal(report.checks.find(({ id }) => id === 'secondary-fill').result.passesAA, false)
  assert.ok(report.checks.find(({ id }) => id === 'secondary-fill').suggestions.aa)
  assert.equal(report.checks.find(({ id }) => id === 'primary-illustration-shape').result.threshold, 3)
  assert.equal(report.checks.find(({ id }) => id === 'secondary-shape-overlap').result.threshold, 3)
  assert.ok(report.checks
    .filter(({ id }) => id !== 'secondary-fill')
    .every(({ suggestions }) => suggestions.aa === undefined))
})

test('reports failing roles and proposes unchanged, exact-ratio alternatives', () => {
  const palette = paletteWith({
    background: '#FFFFFF',
    surface: '#FFFFFF',
    text: '#777777',
    mutedText: '#777777',
    primary: '#777777',
    accent: '#777777',
    border: '#CCCCCC',
    secondary: '#777777',
  })
  const originalPalette = structuredClone(palette)
  const report = getPaletteAccessibilityReport(palette)
  const normalText = report.checks.find(({ id }) => id === 'text-on-surface')
  const border = report.checks.find(({ id }) => id === 'border-on-surface')

  assert.equal(normalText.result.passesAA, false)
  assert.equal(normalText.foregroundLabel, 'Text')
  assert.equal(normalText.backgroundLabel, 'Surface')
  assert.ok(normalText.suggestions.aa)
  assert.ok(normalText.suggestions.aa.ratio >= 4.5)
  assert.ok(normalText.suggestions.aaa)
  assert.ok(normalText.suggestions.aaa.ratio >= 7)
  assert.equal(border.result.passesAA, false)
  assert.ok(border.suggestions.aa)
  assert.ok(border.suggestions.aa.ratio >= 3)
  assert.deepEqual(palette, originalPalette)
  assert.ok(Math.abs(
    getContrastRatio(normalText.suggestions.aa.hex, normalText.backgroundHex) -
    normalText.suggestions.aa.ratio
  ) < 1e-12)
})

test('reports AAA failures separately when no same-background alternative exists', () => {
  const palette = paletteWith({
    background: '#777777',
    surface: '#777777',
    text: '#000000',
    mutedText: '#000000',
    primary: '#000000',
    accent: '#777777',
    border: '#000000',
    secondary: '#000000',
  })
  const report = getPaletteAccessibilityReport(palette)
  const normalText = report.checks.find(({ id }) => id === 'text-on-surface')

  assert.equal(normalText.result.passesAA, true)
  assert.equal(normalText.result.passesAAA, false)
  assert.equal(normalText.suggestions.aaa, null)
  assert.ok(report.summary.aaaFailed > 0)
})

test('rejects missing palette roles and invalid HEX values', () => {
  assert.throws(() => getPaletteAccessibilityReport(null), TypeError)
  assert.throws(
    () => getPaletteAccessibilityReport({ background: '#fff' }),
    TypeError
  )
  assert.throws(
    () => getPaletteAccessibilityReport(paletteWith({
      background: '#FFFFFF',
      surface: '#FFFFFF',
      text: '#XYZ',
      mutedText: '#000000',
      primary: '#000000',
      accent: '#FFFFFF',
      border: '#000000',
      secondary: '#000000',
    })),
    TypeError
  )
})
