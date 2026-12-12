import test from 'node:test'
import assert from 'node:assert/strict'

import { generatePalette } from '../../src/utils/color/generatePalette.js'
import { createTypographyTokens } from '../../src/utils/typography/typography.js'
import presets from '../../src/data/presets.json' with { type: 'json' }
import fontPairings from '../../src/data/fontPairings.json' with { type: 'json' }
import { createDesignTokenCss } from '../../src/utils/design/exportTokens.js'

function getCss() {
  const palette = generatePalette({
    seed: '#527C78',
    scheme: 'triadic',
    designContext: 'landing-page',
  })
  const typography = createTypographyTokens(
    fontPairings.items.find(({ id }) => id === 'FP-05'),
    presets.fallbackStacks
  )
  return {
    palette,
    css: createDesignTokenCss({
      variants: palette.variants,
      typographyVariables: typography.cssVariables,
    }),
  }
}

test('exports valid light/dark semantic colors and typography fallbacks', () => {
  const { css, palette } = getCss()

  assert.match(css, /:root,\s*\[data-theme="light"\]\s*\{/)
  assert.match(css, /\[data-theme="dark"\]\s*\{\s*color-scheme: dark;/)
  assert.ok(css.includes(`--color-background: ${palette.variants.light.background.hex};`))
  assert.ok(css.includes(`--color-background: ${palette.variants.dark.background.hex};`))
  assert.match(css, /--color-muted-text: #[0-9A-F]{6};/)
  assert.match(css, /--font-heading: "Fraunces", Georgia, serif;/)
  assert.match(css, /--font-body: "DM Sans", system-ui, Arial, sans-serif;/)
  assert.match(css, /--font-code: ui-monospace, Consolas, monospace;/)
  assert.equal((css.match(/{/g) ?? []).length, (css.match(/}/g) ?? []).length)
  assert.doesNotMatch(css, /undefined|null/)
})

test('rejects missing variants and unsafe typography CSS values', () => {
  assert.throws(() => createDesignTokenCss(), TypeError)
  assert.throws(
    () => createDesignTokenCss({
      variants: { light: {}, dark: {} },
      typographyVariables: { '--font-body': 'system-ui; color: red' },
    }),
    TypeError
  )
})
