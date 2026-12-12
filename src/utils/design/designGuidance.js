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

const SPACING_SCALE = Object.freeze([4, 8, 12, 16, 24, 32, 48, 64])

function hasColor(palette, role) {
  const color = palette[role]
  return typeof color === 'string' || typeof color?.hex === 'string'
}

export function getDesignGuidance({
  palette,
  projectContext,
  mood,
  pairing,
  typographyTokens,
  contextNotes,
} = {}) {
  if (!palette || typeof palette !== 'object') {
    throw new TypeError('A semantic palette is required')
  }
  if (typeof projectContext !== 'string' || !projectContext.trim()) {
    throw new TypeError('A project context is required')
  }
  if (typeof mood !== 'string' || !mood.trim()) {
    throw new TypeError('A mood is required')
  }
  if (!typographyTokens?.roles?.body) {
    throw new TypeError('Typography body tokens are required')
  }
  if (!contextNotes || typeof contextNotes !== 'object') {
    throw new TypeError('Project context guidance is required')
  }

  const missingRoles = COLOR_ROLES.filter((role) => !hasColor(palette, role))
  const backgroundHex = palette.background?.hex ?? palette.background
  const surfaceHex = palette.surface?.hex ?? palette.surface
  const bodyRole = typographyTokens.roles.body
  const bodyIsMonospace = /\bmono(?:space)?\b/i.test(
    `${pairing?.bodyFont ?? ''} ${pairing?.pairingType ?? ''}`
  )
  const contextNote = contextNotes[projectContext] ??
    'Match information density and hierarchy to the task people need to complete.'
  const pairingNote = pairing
    ? `Current pairing: ${pairing.headingFont} for headings and ${pairing.bodyFont} for body.`
    : 'No curated pairing matches this context; the preview uses the system serif/sans-serif fallback.'
  const bodyNote = bodyIsMonospace
    ? ' The selected body family is monospace; prefer a proportional body family for extended prose.'
    : ''

  return [
    {
      id: 'semantic-colors',
      title: 'Semantic color tokens',
      kind: missingRoles.length ? 'review' : 'guidance',
      recommendation: missingRoles.length
        ? `Add explicit roles for ${missingRoles.join(', ')} before assigning colors to components.`
        : 'Keep components bound to background, surface, primary, secondary, accent, text, muted-text, and border roles rather than repeating raw HEX values. Define status colors separately when the product has those states.',
    },
    {
      id: 'spacing',
      title: 'Spacing consistency',
      kind: 'guidance',
      recommendation: `Use ${SPACING_SCALE.join(', ')}px as a flexible starting scale. Keep related controls and labels close together, and reserve larger steps for section separation; adjust for the selected context rather than forcing every gap onto the scale.`,
    },
    {
      id: 'typography',
      title: 'Typography hierarchy',
      kind: 'guidance',
      recommendation: `${pairingNote} Keep Display/H1 for the strongest message, H2–H4 for structure, and body roles for sustained reading. The current body token is ${bodyRole.fontSize} with ${bodyRole.lineHeight} line-height; review at mobile and desktop sizes.${bodyNote}`,
    },
    {
      id: 'surfaces',
      title: 'Surface hierarchy',
      kind: 'guidance',
      recommendation: `Use ${backgroundHex ?? 'the background role'} for the canvas and ${surfaceHex ?? 'the surface role'} for cards or panels. If that distinction is hard to perceive in context, adjust the surface tone or add a restrained border; check text against the surface it actually sits on.`,
    },
    {
      id: 'radii',
      title: 'Border-radius consistency',
      kind: 'guidance',
      recommendation: 'The current sample uses mostly square cards and controls, with circles reserved for decorative marks. Keep component corners in a coherent 0–2px family unless the product calls for a softer system; use pill radii only for pill-shaped elements.',
    },
    {
      id: 'density',
      title: 'Visual density and context',
      kind: 'guidance',
      recommendation: `For ${projectContext.replace(/-/g, ' ')}: ${contextNote} Treat “${mood}” as a creative brief, not a rule that automatically determines colors, spacing, or density.`,
    },
    {
      id: 'generic-patterns',
      title: 'Pattern review suggestion',
      kind: 'review',
      recommendation: 'Review whether the familiar hero, CTA, and split-illustration composition fits the product story. It may be appropriate; this single example cannot determine whether a pattern is overused across a wider design.',
    },
  ]
}
