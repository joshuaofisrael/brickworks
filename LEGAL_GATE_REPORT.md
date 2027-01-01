# Legal gate report — mortarsmash.com (brickworks)

Domain: **mortarsmash.com**  
Repo: `joshuaofisrael/brickworks`  
Branch: `legal-gate-2027-01`  
Date: 1 January 2027  
Operator: Joshua Israel Ventures LLC  

This report does **not** claim zero risk or legal compliance. It records observations, reversible holds, tests run, and unresolved owners.

## Overlapping open PRs (do not merge this gate PR)

| PR | Title | Notes |
|----|-------|-------|
| [#23](https://github.com/joshuaofisrael/brickworks/pull/23) | SEO 31 Dec: cold weather, preblended mortar, frost grades, joint profiles | **Pending** (named in launch prompt). Live/SEO content; may diverge from `main`. |
| [#22](https://github.com/joshuaofisrael/brickworks/pull/22) | Recover cold-weather and frost-resistance lead pages | Overlaps SEO topic cluster with #23. |
| [#21](https://github.com/joshuaofisrael/brickworks/pull/21) | Fix sourced brick figures and add flashing and estimating guides | Content quality / sourcing. |
| [#20](https://github.com/joshuaofisrael/brickworks/pull/20) | Add evergreen masonry guides and strip visible AI image labels | Guides / image labelling — may conflict with image-policy labelling goals. |

## Issue table

| domain | exact URL | observed issue | priority | current evidence | fix made | test results | unresolved requirement / owner |
|--------|-----------|----------------|----------|------------------|----------|--------------|--------------------------------|
| mortarsmash.com | https://mortarsmash.com/brick-calculator (live) and `/brick-calculator.html` | P0 structural footing sizes and 1:2:4 concrete mix defaults published as calculator guidance (450×225 mm, bag counts, retaining-wall deferral still presented defaults) | P0 | Live and repo `#footing` short answer quoted “450 mm wide and 225 mm deep” and “1:2:4 mix”; FAQ + FAQPage schema repeated the same | Suspended behind `LEGAL_HOLD_STRUCTURAL` in `legal-config.js`; hold page at `#footing` (200, not 404); original archived in `_legal_hold/brick-calculator-footing-section.html`; schema/FAQ updated; referrals to codes, licensed SE, manufacturer data sheets | Manual HTML assert: defaults absent; quantity calculator still runs; fail-closed unit checks in Node | Qualified structural engineer review before any restore — **qualified engineer**; counsel if republishing design tables — **counsel** |
| mortarsmash.com | https://mortarsmash.com/mortar-calculator / `mortar-calculator.html` | Mix defaults framed for retaining / below-grade / structural jobs (1:3, Type S/M) | P0 | `#mix` and FAQ prescribed mixes for retaining walls | Structural mix guidance held; quantity estimator kept and labelled estimates-only; archive in `_legal_hold/mortar-calculator-mix-guidance.html` | Page still estimates quantities; unknown inputs fail closed | Engineer / manufacturer spec confirmation before restore — **qualified engineer** |
| mortarsmash.com | Brick/mortar calculator JS | Soft fail: unknown inputs could still produce numbers via `\|\|0` coercion | P0 | Prior `calculator.js` `n(id)` returned 0 for bad input | Fail closed: clear outputs and status message on unknown/invalid inputs; mix/thickness enums validated | Node fail-closed checks pass | none for this control — monitor if UX needs clearer inline errors |
| mortarsmash.com | Sitewide pages loading GA4 | gtag fetched with no consent banner; Cloudflare beacon always loaded | P1 | Unconditional `googletagmanager.com/gtag/js?id=G-K96BEV0F33` + beacon token in HTML | `consent.js` + `legal-config.js`: no gtag/beacon until Accept; equal Accept/Reject; Cookie settings withdraw; GPC → reject; `page_location` without query; privacy/disclosure/disclaimer/about/terms aligned; AdSense remains unloaded; `ads.txt` kept | Playwright consent tests (local + live baseline): see Test results | Google-certified CMP before personalized AdSense in EEA/UK/CH — **Joshua**; geo-IP not simulated — noted |
| mortarsmash.com | privacy.html / disclosure.html | Policy said AdSense “we use” while scripts detached / ads.txt empty | P1 | disclosure & privacy AdSense sections vs empty `ads.txt` and no `adsbygoogle` | Text updated to match detached AdSense + consent-gated analytics | Legal-pages check script | Re-enable ads only after CMP decision — **Joshua** |
| mortarsmash.com | Legal pages inventory | Need operator, privacy, terms, contact, disclaimer present | monitor | Files present on `main` | Left intact; dates/wording updated where behaviour changed | legal-pages check: **no finding** (adequate pages present) | Counsel review of nonwaivable rights / Florida terms — **counsel** (not claimed complete) |
| mortarsmash.com | Image / asset rights | AI photos and original diagrams; no third-party stock files found | monitor | `images/*`, image-policy.html | `license-manifest.csv` recorded; AI captions retained | Manifest complete for repo assets | Commercial rights to AI tooling outputs depend on generation vendor terms — **Joshua** verify vendor ToS if needed |
| mortarsmash.com | CoasterMap/RCDB-style copied datasets | N/A to this domain | monitor | Repo has no RCDB/CruiseMapper/F1 import scripts or CSVs | **no finding** for this repo | Grep/inventory | n/a |
| mortarsmash.com | Accessibility WCAG 2.2 AA target | Automation only; no conformance claim | P1 | Static HTML calculators | No intentional a11y regressions; consent buttons focusable; axe on home + brick calculator + privacy | axe-core: see Test results (report honestly) | Manual SR/keyboard audit + remediations — **Joshua**; automation ≠ conformance |
| mortarsmash.com | Live vs repo | Live Cloudflare Pages sometimes ahead of repo | monitor | Live brick-calculator still served footing defaults at gate time; PR #23 notes live sync | Repo-side hold applied; **live-only content, fix must be ported** after deploy approval | Live consent baseline recorded pre-deploy | Deploy only after owner approval — **Joshua** (this PR must not deploy) |

## Test results (summary)

Artifacts: `legal-gate-tests/RESULTS.md`, `legal-gate-tests/results.json` (re-run: `node legal-gate-tests/run-checks.mjs` after `npm i playwright axe-core` and `npx playwright install chromium`).

1. **Static / “build”**: static site; calculator smoke on local server — bricks estimate still produced; footing hold present; defaults absent; fail-closed message on cleared brick length — **pass**.
2. **Consent test (Playwright)**: US + EEA-like locales/timezones (**real geo-IP cannot be simulated**). Local branch: tracking **0** on first load, after Reject, after withdraw; tracking loads only after Accept; Accept/Reject same geometry (112×49); GPC mock → rejected, no tracking. Live baseline (pre-deploy): **5** tracking hits, **no** consent banner (expected until deploy).
3. **Accessibility (axe-core)**: home, brick calculator, privacy — remaining **color-contrast** findings (pre-existing brick/nav palette); empty-table-header and landmark-unique remediated on touched pages. **Not** a WCAG conformance claim.
4. **Legal-pages check**: privacy, terms, disclaimer, disclosure, contact, about, image-policy, editorial-policy, ads.txt — **no finding** (adequate).
5. **License manifest**: `license-manifest.csv` at repo root.
6. **Link check**: internal relative hrefs on changed legal/calculator pages resolve; root-absolute `/favicon.ico` and `/apple-touch-icon.png` exist at site root (**no finding** for missing calculator/legal targets).

## Unresolved (owners)

- Restore of held structural defaults: **qualified structural engineer**, then **Joshua**.
- Google-certified CMP if personalized AdSense returns for EEA/UK/CH: **Joshua**.
- Counsel pass on terms/privacy/nonwaivable rights: **counsel**.
- Port live-only Pages content if still ahead at deploy time: **Joshua**.
- Full manual accessibility audit: **Joshua**.

## Reversible hold

- Flag: `window.MS_LEGAL.LEGAL_HOLD_STRUCTURAL` in `legal-config.js` (default `true`).
- Archive: `_legal_hold/` with README.
