# How players and crawlers find Tukany

Tukany publishes an interactive fretboard, a scale chart and a tuning chart in
six languages. A player can read the practice answers and both tables without
running JavaScript. Playback, transposition, instrument editing and PDF
generation run in the browser.

## Choose a link to share

| Reader’s question                                  | Best destination                                                                           | What the reader can check                                          |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| What notes are in A minor pentatonic?              | [A minor pentatonic on guitar](https://tukany.com/?key=A&scale=minor-pentatonic#fretboard) | A, C, D, E and G on the neck and staff                             |
| How does minor blues differ from minor pentatonic? | [Minor blues in the scale chart](https://tukany.com/scale-chart/#minor-blues)              | The added ♭5, between 4 and 5                                      |
| What are the strings in Drop D?                    | [Six-string guitar in Drop D](https://tukany.com/tuning-chart/#guitar-drop-d)              | D2 A2 D3 G3 B3 E4 from low to high                                 |
| How do I practice with the band?                   | [Backing track answer](https://tukany.com/#answer-backing)                                 | How to follow a changing chord root                                |
| Which PDF should I choose?                         | [Download options explained](https://tukany.com/#answer-downloads)                         | One chart, all 12 keys, one family or the full catalog             |
| Can I print a custom scale?                        | [A custom pentatonic formula](https://tukany.com/?key=A&formula=1+b3+4+5+b7#pdf-export)    | The one-page chart and transposition guide accept custom intervals |

A URL with `key=` starts a portable setup. Without a setup, the explorer can
resume preferences stored on the reader’s device. To share an exercise, select
the scale, tuning and pattern, then copy the full browser address. Paper size
and theme stay on the device. [Practice link examples](../README.md#start-with-a-scale)

The browser builds each PDF on request. Link to the setup and name the download
option in the lesson. For example, open [C major on guitar](https://tukany.com/?key=C#pdf-export)
and choose **Transposition guide** to practice major in all 12 keys. Choose
**Major & modes** to compare seven scales with C held constant.
[Printable guides](../README.md#printable-guitar-and-bass-guides)

## Language editions

| Edition             | Explorer                            | Scale chart                                                     | Tuning chart                                                            |
| ------------------- | ----------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------- |
| English · `en-US`   | [English](https://tukany.com/)      | [Scale chart](https://tukany.com/scale-chart/)                  | [Tuning chart](https://tukany.com/tuning-chart/)                        |
| Português · `pt-BR` | [Português](https://tukany.com/pt/) | [Tabela de escalas](https://tukany.com/pt/tabela-de-escalas/)   | [Tabela de afinações](https://tukany.com/pt/tabela-de-afinacoes/)       |
| Español · `es-ES`   | [Español](https://tukany.com/es/)   | [Tabla de escalas](https://tukany.com/es/tabla-de-escalas/)     | [Tabla de afinaciones](https://tukany.com/es/tabla-de-afinaciones/)     |
| Italiano · `it-IT`  | [Italiano](https://tukany.com/it/)  | [Tabella delle scale](https://tukany.com/it/tabella-scale/)     | [Tabella delle accordature](https://tukany.com/it/tabella-accordature/) |
| Français · `fr-FR`  | [Français](https://tukany.com/fr/)  | [Tableau des gammes](https://tukany.com/fr/tableau-des-gammes/) | [Tableau des accordages](https://tukany.com/fr/tableau-des-accordages/) |
| Deutsch · `de-DE`   | [Deutsch](https://tukany.com/de/)   | [Tonleitertabelle](https://tukany.com/de/tonleitertabelle/)     | [Stimmungstabelle](https://tukany.com/de/stimmungen/)                   |

The language path works with practice queries, as in
[A minor pentatonic in Portuguese](https://tukany.com/pt/?key=A&scale=minor-pentatonic).
Older `?lang=pt` links still work. In the app, switching languages preserves
the current setup and updates the title, description, canonical, Markdown
link, social tags, structured data and practice answers.

## SEO and social previews

Each HTML page has a unique title, description, single main heading and
absolute, self-referencing canonical URL. The explorer’s canonical groups
practice queries under the language edition. Keep query URLs accessible so
a crawler can see the canonical. [Google’s canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)

The [HTML head](../scripts/homepage.mjs) and [XML sitemap](../scripts/sitemap.mjs)
use the same [language alternates](../src/site.mjs). Each set includes its
own URL, the five other editions of that page and the corresponding English
page as `x-default`. The `hreflang` codes target languages, while HTML `lang`
and Open Graph locales identify regional wording. A French tuning chart must
point to the other tuning charts. [Google’s localized page examples](https://developers.google.com/search/docs/specialty/international/localized-versions)

Open Graph and X cards use the localized page text and image description.
The shared [1200 × 630 preview](../public/assets/tukany-social.jpg) shows the
Tukany marks beside an electric guitar. Follow the [branding guide](../BRANDING.md)
when changing the artwork. [Open Graph metadata](https://ogp.me/)

### Structured data

- Each JSON-LD graph identifies Tukany as the site and Lucas Marques as its
  author or publisher. The page name, URL, language, description and related
  links reflect the corresponding HTML.
- The explorer’s main entity is a free `WebApplication`. Its features include
  practice charts and transposition guides. The [MPL 2.0](../LICENSE) applies
  to software. A zero price alone does not qualify the app for a review-based
  [software rich result](https://developers.google.com/search/docs/appearance/structured-data/software-app).
- Each chart is a `CollectionPage` with a [Table](https://schema.org/Table)
  for each visible scale family or instrument and string count. Follow the
  table ID to its heading. The chart carries the [educational content license](../CONTENT-LICENSE.md).

Keep markup aligned with what a visitor can verify. Avoid fabricated ratings,
unpublished downloads and unsupported claims about learning outcomes.
[Google’s structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)

## AEO and GEO

Answer engine optimization (AEO) and generative engine optimization (GEO)
start with the player’s actual question. In Tukany, an answer should include
the note names or action, the relevant instrument and tuning, and a way to
check the result. Google applies its search fundamentals to AI features and
does not use `llms.txt` as a ranking signal. [Google’s guidance for generative search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)

- Keep the [localized answers](../src/discovery-copy.mjs) short enough to
  stand alone. A claim about frets 5 and 8 needs the string, instrument and
  tuning. A claim about fingerings needs the supported setup.
- Reuse the same answer ID across editions. The six fragments are
  `#answer-minor-pentatonic`, `#answer-patterns`, `#answer-tuning`,
  `#answer-backing`, `#answer-downloads` and `#answer-share`. The explorer
  opens the linked answer on arrival. With JavaScript off, select the
  question to expand its text.
- Use stable row IDs for exact formulas and pitches. Both charts start from
  [catalog data](../src/catalog.mjs). Include a [musical reference](references.md)
  for new conventions, and verify examples against the [practice link parser](../src/practice-link.mjs).

## Public discovery files

| File                                              | Contents                                                                                                                                      | Build source                                                            |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [robots.txt](https://tukany.com/robots.txt)       | One wildcard rule allows the public site and its assets. The sitemap URL is absolute.                                                         | [sitemap.mjs](../scripts/sitemap.mjs)                                   |
| [sitemap.xml](https://tukany.com/sitemap.xml)     | 18 canonical HTML pages with reciprocal language links                                                                                        | [sitemap.mjs](../scripts/sitemap.mjs)                                   |
| [llms.txt](https://tukany.com/llms.txt)           | A short Markdown directory of interactive pages, text editions, practice examples and source material                                         | [llms.mjs](../scripts/llms.mjs)                                         |
| [llms-full.txt](https://tukany.com/llms-full.txt) | English questions, PDF choices, practice URL examples, 67 formulas with notes on C and 44 tunings with sounding pitches                       | [llms.mjs](../scripts/llms.mjs)                                         |
| [index.md](https://tukany.com/index.md)           | One readable version per page. Compare the [French scale table](https://tukany.com/fr/tableau-des-gammes/index.md) with its HTML counterpart. | [llms.mjs](../scripts/llms.mjs) and [charts.mjs](../scripts/charts.mjs) |

These are [build outputs](../scripts/build.mjs). Edit the source and rebuild.
The sitemap omits practice queries, fragments, Markdown, generated PDFs and
retired articles. It omits `lastmod` because a build timestamp cannot establish
when an individual page’s content last changed.
[Google’s sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

Each HTML document advertises its Markdown file with `rel="alternate"` and
`type="text/markdown"`. The `describedby` link points to the directory.
The [llms.txt proposal](https://llmstxt.org/) describes an optional convention.
Services decide which formats to read. Use the HTML page or an exact row link
when citing a result for a player.

### Crawler access

Host `robots.txt` at the root of the production domain. A file under a project
preview path cannot govern the parent host. Keep the app’s scripts, styles and
fonts reachable. A firewall or CDN can still reject a request allowed by the
file. [Google’s robots.txt guide](https://developers.google.com/crawling/docs/robots-txt/create-robots-txt)

The wildcard also allows OpenAI’s search crawler (`OAI-SearchBot`) and training
crawler (`GPTBot`). These have independent controls. Review any change to
training permissions separately from search access. [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots)

## Verify a release

Run the checks from the repository root. The build tests write `dist/`.
Playwright builds its own preview. Run them in sequence.

```sh
node --test tests/discovery-files.test.mjs tests/build.test.mjs
npm run test:browser -- tests/e2e/discovery.spec.mjs
node scripts/serve.mjs
```

1. Open the [local sitemap](http://127.0.0.1:4173/sitemap.xml) and
   [assistant directory](http://127.0.0.1:4173/llms.txt). Their absolute
   links intentionally use the production domain. Check the corresponding
   local paths before deploying.
2. Follow [the French PDF question](http://127.0.0.1:4173/fr/#answer-downloads)
   and switch to German. Compare the answer with the
   [German text edition](http://127.0.0.1:4173/de/index.md).
3. With JavaScript disabled, read the [Portuguese tuning chart](http://127.0.0.1:4173/pt/tabela-de-afinacoes/#guitar-drop-d)
   and verify the six pitches. Enable JavaScript, transpose the scale chart
   to A and follow minor pentatonic to the bass fretboard. Check A C D E G.
4. After [GitHub Pages publishes](../.github/workflows/pages.yml), repeat
   the checks over HTTPS. Confirm the root discovery files and all sitemap
   URLs return 200, with the expected content and no unexpected redirects.
   Verify the canonical and social image in page source. A registrar landing
   page can also return 200. [GitHub Pages custom domain setup](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

When adding an edition, update the [language registry](../src/locales.mjs),
[chart slugs](../src/site.mjs), interface labels, selector, flags, answers,
README and language table above. When retiring a URL, redirect only to a
close replacement. Otherwise let it return 404. Keep the older practice and
scale-reference articles out of the generated directories.
[Google’s guidance on moving content](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)

## Submit the deployed sitemap

1. In Google Search Console, use the [verified domain property](https://support.google.com/webmasters/answer/9008080)
   for `tukany.com`. Submit `https://tukany.com/sitemap.xml` or check the
   last read date on the existing entry. Inspect one explorer and one of
   each chart in different languages. The live test checks fetchability.
   The indexed report shows Google’s selected canonical.
   [URL Inspection](https://support.google.com/webmasters/answer/9012289)
2. In Bing Webmaster Tools, check the same address in the site’s
   [Sitemaps report](https://www.bing.com/webmasters/help/sitemaps-3b5cf6ed).
   Search engines choose which URLs to index and when to show them.
3. Compare two consecutive 28-day periods after indexing. Group impressions
   and clicks by page, language and question in [Search Console](https://support.google.com/webmasters/answer/10267942).
   Look for searches such as “guitar scales in all 12 keys PDF” and “Drop D
   bass notes”. Compare the page that appeared with the answer the player
   needed. Review cited URLs and query phrases in [Bing AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/).
   A citation and a visit measure different things.

## Keep public listings consistent

The GitHub repository’s **About** text is separate from the README. Use
[the public homepage](https://tukany.com/) and the description in
[package.json](../package.json) when refreshing the listing. Relevant topics
include `guitar-scales`, `bass-guitar`, `fretboard` and `alternate-tunings`.
