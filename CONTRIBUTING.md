# Contributing

Tukany accepts corrections and improvements to its music model, interface,
printable references, and educational content. Start with the [architecture](docs/architecture.md)
and [testing guide](docs/testing.md).

## Local workflow

Use Node.js 22 or newer. The [Node-only workflow](README.md#run-locally)
can build and serve the app without installing packages. Install Prettier and
Playwright for the full set of checks.

```sh
npm ci
npm run format:check
npm test
npx playwright install chromium firefox webkit
npm run test:browser
npm run build
npm run dev
```

Open [the local preview](http://127.0.0.1:4173/). Rebuild after editing source
files. The Node build test and the browser suite both replace `dist/`, so run
them sequentially. The [focused checks](docs/testing.md#focused-checks) cover
discovery and PDF changes separately. Use `npm run format` for maintained
source, tests and documentation.

## Music and catalog changes

- Include exact sounding pitches with octaves for tunings, or intervals and degree
  formulas for scales, plus a reliable musical reference.
- Keep IDs stable in [the catalog](src/catalog.mjs). Practice links, chart row
  anchors, PDF links and the plain-text catalog depend on them. Document
  alternate names as aliases.
- Include names in [all supported languages](src/locales.mjs) or identify
  translations needing review. Keep pitches and degrees independent of the
  coordinates used to draw them.
- Check altered tunings, extended string counts, both orientations and labels.
  Compare the explorer, reference tables, plain-text catalog and a
  [generated PDF](README.md#generate-a-pdf) for the same tuning or scale.
  Record the source of the musical facts in [references](docs/references.md).

## Interface and documentation changes

- Use the supplied headstock icons for the instrument selector and the bundled
  Font Awesome Free Solid icons for other controls. Give each control
  an accessible label and mark its icon `aria-hidden="true"`. Keep interface
  assets and generated controls free of custom SVG icons. See the separate
  [branding instructions](BRANDING.md) for the official artwork.
- Keep root and scale easy to reach on phone and desktop layouts.
- Use explicit labels, keyboard controls, meaningful focus return, and inline
  validation. Follow the manual checklist in [testing.md](docs/testing.md).
- For PDF changes, compare a one-page chart, a 12-key guide and both
  single-root collections. Test A4 and US Letter, long translated names,
  a selected pattern and a setup with no supported fingering. Follow a
  chart’s practice link and compare it with the printed setup.
- Update current [screenshots](docs/assets/README.md) when a visible change
  makes them inaccurate. The archived walkthrough shows the earlier interface.
- Describe behavior, validation and known limits in the pull request. Add
  tests that exercise behavior, such as opening a practice link or comparing
  a PDF page estimate with the exported page count. For wording changes,
  check the rendered result without duplicating the prose in test assertions.

## Public pages and discovery

- Write instructions a player can try in the app. Use the exact names of
  controls and a reproducible example. Update [localized answers](src/discovery-copy.mjs)
  and [interface copy](src/i18n.mjs) together when a feature changes.
- For a new language, register the edition in [locales](src/locales.mjs),
  supply catalog translations, chart slugs in [site.mjs](src/site.mjs),
  interface and PDF copy, and a link in the README. Check the language
  selector, chart navigation and translated page metadata.
- Edit the [site build](scripts/build.mjs) and its inputs. The build generates
  HTML, Markdown, the [sitemap and robots rules](scripts/sitemap.mjs) and
  [assistant references](scripts/llms.mjs) under `dist/`. Keep individual
  practice queries and browser-generated files out of the sitemap.
- Follow the [discovery guide](docs/discovery.md) to check localized HTML with
  JavaScript disabled, compare the Markdown and HTML versions, and verify
  canonical links, language alternates and crawl rules.

## Licensing and attribution

Use original educational prose. Code contributions use [MPL 2.0](LICENSE).
Original educational content uses [CC BY 4.0](CONTENT-LICENSE.md). Follow [BRANDING.md](BRANDING.md) for the logo
and preserve [third-party notices](THIRD-PARTY-NOTICES.md). Do not add instrument
samples or other assets without documenting their source and license.

AI assistance is welcome. Review generated changes, verify musical claims and
record the checks you performed.
