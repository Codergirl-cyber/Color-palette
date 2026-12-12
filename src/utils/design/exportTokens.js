import { normalizeHex } from '../color/convert.js'

const COLOR_ROLES = Object.freeze([
  'background',
  'surface',
  'primary',
  'secondary',
  'accent',
  'text',
  'mutedText',
  'border',
])

function getColorHex(palette, role, theme) {
  const color = palette[role]
  const hex = typeof color === 'string' ? color : color?.hex
  if (typeof hex !== 'string') {
    throw new TypeError(`The ${theme} palette is missing the "${role}" color`)
  }
  return normalizeHex(hex)
}

function getColorDeclarations(palette, theme) {
  if (!palette || typeof palette !== 'object') {
    throw new TypeError(`The ${theme} palette must be a semantic color object`)
  }

  return COLOR_ROLES.map((role) => {
    const property = role.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
    return `  --color-${property}: ${getColorHex(palette, role, theme)};`
  })
}

function getTypographyDeclarations(variables) {
  if (!variables || typeof variables !== 'object' || Array.isArray(variables)) {
    throw new TypeError('Typography CSS variables are required')
  }

  const entries = Object.entries(variables)
  if (entries.length === 0) {
    throw new TypeError('At least one typography CSS variable is required')
  }

  return entries.map(([property, value]) => {
    if (!/^--[a-z][a-z0-9-]*$/.test(property)) {
      throw new TypeError(`Invalid CSS custom property name: ${property}`)
    }
    if (
      typeof value !== 'string' ||
      value.trim() === '' ||
      /[;{}\r\n]/.test(value)
    ) {
      throw new TypeError(`Invalid value for CSS custom property: ${property}`)
    }
    return `  ${property}: ${value};`
  })
}

export function createDesignTokenCss({ variants, typographyVariables } = {}) {
  if (
    !variants ||
    typeof variants !== 'object' ||
    !variants.light ||
    !variants.dark
  ) {
    throw new TypeError('Both light and dark palette variants are required')
  }

  const lightColors = getColorDeclarations(variants.light, 'light')
  const darkColors = getColorDeclarations(variants.dark, 'dark')
  const typography = getTypographyDeclarations(typographyVariables)

  return [
    ':root,',
    '[data-theme="light"] {',
    '  color-scheme: light;',
    ...lightColors,
    '}',
    '',
    '[data-theme="dark"] {',
    '  color-scheme: dark;',
    ...darkColors,
    '}',
    '',
    ':root {',
    ...typography,
    '}',
  ].join('\n')
}
