# Radial Rosette Archive

![Original radial motif cover](site/art/cover.svg)

Independent fictional graphic radial motif portfolio and actual symbolic rosette construction bench. Four original angular motifs are built from four-point polygon petals repeated mathematically about a center. This is virtual graphic art, not historic ornament reproduction, physical fabrication, construction or engineering.

## Contents
- [Live site](https://brajesh31-dev.github.io/radial-rosette-archive/)
- [Motif archive](site/work.html)
- [Rosette bench](site/bench.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing](docs/TESTING.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

## Exact radial construction
Choose n in4/6/8/10/12, inner radius in20/32/44, outer radius in80/100/120, phase in0/15/30/45 degrees. For petal i, base angle a=phase+i×360/n, half-step h=π/n, shoulder radius m=(inner+outer)/2. Its four vertices follow polar points (inner,a), (m,a−h), (outer,a), (m,a+h). Coordinates use r(cosθ,sinθ), SVG adds200 to each. All petals are rotations of the same base form; their angular wedges are separated except shared boundary tips.

The actual model computes individual polygon areas with shoelace and sums before rounding. Analytic per-petal area is m×(outer−inner)×sin(h). Default Bloom6/32/100/15° gives angular step60°, shoulder66 and total area13464.000. Halo12/44/80/30° gives6932.209; Flare8/20/120/45° gives21430.272; Compass4/20/120/0° gives19798.990. All lengths and areas are abstract model units.

## Interaction
Native selectors change draft only. Apply calculates actual SVG petals, radius guides, count, step, shoulder and area receipt with per-petal outer tips. Undo restores up to30 prior applied states; Reset returns Bloom. Archive links contain one allowlisted original motif key. No persistence or personal data.

```mermaid
flowchart LR
 A[Draft count radii phase] --> B[Apply and history]
 B --> C[Polar vertex mapping]
 C --> D[Actual SVG polygons]
 C --> E[Symmetry and area receipts]
```

## Verification
Native local HTML/CSS/ES modules/SVG only. Node24 deterministic tests cover5 counts×3 inner×3 outer×4 phases=180 settings. Independent oracle builds a local petal and rotates it by successive complex products, compares every coordinate and radius, checks analytical area, symmetry step and history.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

Actual hosted fixture reads every SVG polygon point, independently checks each vertex and shoelace area, fill/stroke, radius guides and numerical receipts. Native keyboard/touch, draft/apply/undo/reset/archive, original art, canonical pages, 404 and document overflow/errors are exercised at four widths and both motion preferences. Pages deploys after successful tests; CodeQL scans JavaScript and Actions with full extractor opt-in. Actual final hosted results must be observed.

## Provenance
Public official Framer [afterprint](https://www.framer.com/marketplace/templates/afterprint/) influenced broad poster-editorial hierarchy only. All original graphic motif geometry, SVGs, layout, narrative and code are independently authored. No historic ornament, copied assets, fonts, real clients, physical construction, fabrication, material guidance, audio, license grant, release or registry distribution.

## Observed publication evidence (2026-12-29 UTC)
Exact source commit `65593fdc98cea87343726dfa337f0e541284a606` passed [GitHub Pages](https://github.com/brajesh31-dev/radial-rosette-archive/actions/runs/52556020251) including both Node suites, eight hosted Chromium rosette journeys and deployment; [CodeQL](https://github.com/brajesh31-dev/radial-rosette-archive/actions/runs/52556020278) scanned four of four JavaScript files and two of two Actions files, with results uploaded. A second independent oracle inferred radius and polar angle from actual coordinates, independently checked perpendicular diagonals, and calculated petal area from their cross product. All 180 settings, 1,440 petals, 5,760 vertices and 16,740 assertions passed.

Direct deployed browser observed Bloom six actual SVG polygons, radius guides32/100, symmetry step60°, shoulder66, SVG shoelace total13464.000 and first outer tip (296.592583,225.881905). Native select Home/End modified only draft until Apply; four petals at radii44/120 phase45° yielded 90° step, shoulder82, total17626.758 and first tip (284.852814,284.852814). Undo restored Bloom; twelve petals with default radii produced total13938.958 then Reset restored Bloom. All four archive SVGs loaded; Halo archive12/44/80/30° rendered twelve polygons, step30°, shoulder62 and area6932.209. Actual computed fill/stroke and independently measured SVG area matched. No application console errors or document overflow observed. Main only, zero open PRs/issues and zero open code-scanning, Dependabot, malware and secret-scanning alerts at inspection time. These are observed checkpoints, not a future security guarantee or physical geometry specification.
