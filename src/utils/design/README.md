# Design guidance and token export

`getDesignGuidance()` produces context-sensitive prompts for semantic color
roles, spacing, type hierarchy, surfaces, radii, visual density, and familiar
layout patterns. These are recommendations, not design or accessibility
pass/fail checks. The pattern prompt intentionally calls for human review.

`createDesignTokenCss()` serializes the generated light/dark palette variants
and selected typography custom properties. Light colors are the default;
`data-theme="dark"` activates the dark color tokens. Typography families
include their configured local fallback stacks. Font availability and
licensing remain unverified when the source dataset says so.
