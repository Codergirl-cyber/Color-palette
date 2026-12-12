# Typography utilities

`getPairingsForContext(dataset, projectContext)` filters the supplied runtime
pairing data by its recommended categories. `createTypographyTokens(pairing,
fallbackStacks)` returns semantic role tokens and CSS custom properties for the
selected pairing.

Typography roles use responsive `rem`/`clamp()` defaults from
`Research/TYPOGRAPHY_RULES.md`. Family names are used only as CSS family
preferences with the supplied system, serif, and monospace fallback stacks.
The utilities do not load remote fonts. The current pairing dataset marks
availability, weights, licenses, and font URLs unverified; consumers should
preserve that status until those details are checked.
