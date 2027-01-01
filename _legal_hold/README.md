# Legal hold archive (reversible)

This folder preserves content suspended by the 2027-01 legal-gate sprint for mortarsmash.com.

## Flags

- `LEGAL_HOLD_STRUCTURAL` in `/legal-config.js` (default `true`): hides structural footing sizes, concrete/mortar mix defaults framed as design guidance, and load-bearing / retaining-wall sizing advice on the brick and mortar calculators.

## Restore

1. Set `LEGAL_HOLD_STRUCTURAL` to `false` only after qualified structural-engineer review.
2. Restore held HTML from the files in this folder into the live pages (paths noted in each file header).
3. Do not treat restoration as certification that the material is safe or code-compliant.

## Held files

- `brick-calculator-footing-section.html` — original `#footing` section, footing FAQ answer, and related schema FAQ text.
- `mortar-calculator-mix-guidance.html` — original “which mortar mix” structural job guidance (retaining / below-grade).

URLs such as `/brick-calculator.html#footing` remain 200 with a hold notice rather than 404.
