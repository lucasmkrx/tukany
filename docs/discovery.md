# How players and crawlers find Tukany

## Language editions

Tukany serves the same guitar and bass scale explorer in six languages. Use these
addresses when linking from a lesson, a repository, or a translation.

| Edition            | Public URL                               | HTML language |
| ------------------ | ---------------------------------------- | ------------- |
| English (US)       | [tukany.com](https://tukany.com/)        | `en-US`       |
| Português (Brasil) | [tukany.com/pt/](https://tukany.com/pt/) | `pt-BR`       |
| Español            | [tukany.com/es/](https://tukany.com/es/) | `es-ES`       |
| Italiano           | [tukany.com/it/](https://tukany.com/it/) | `it-IT`       |
| Français           | [tukany.com/fr/](https://tukany.com/fr/) | `fr-FR`       |
| Deutsch            | [tukany.com/de/](https://tukany.com/de/) | `de-DE`       |

Each address serves HTML in that language, including the title, description, and
heading. Each page identifies its own preferred URL with `rel="canonical"` and
names all six editions with reciprocal `hreflang` links. The alternates use
language codes such as `es` so speakers in any country can find that edition.
The HTML language tag identifies the regional wording. Each group uses the English
version of the same page as its `x-default` fallback. [Google’s guide to localized pages](https://developers.google.com/search/docs/specialty/international/localized-versions)

## What readers can find before JavaScript runs

The explorer includes short answers about playing A minor pentatonic, setting
up a left-handed instrument, changing tunings and printing or sharing a diagram.
Each edition links to two reference tables in the same language.

- The [scale chart](https://tukany.com/scale-chart/) lists formulas and notes on C.
  Link directly to a row such as [minor pentatonic](https://tukany.com/scale-chart/#minor-pentatonic).
  Changing the root in the browser transposes every row and updates the guitar and bass links.
- The [tuning chart](https://tukany.com/tuning-chart/) groups open-string pitches by
  instrument and string count. [Drop D on six-string guitar](https://tukany.com/tuning-chart/#guitar-drop-d)
  shows the exact sounding octaves. The tuning name opens the explorer in C major.

The build uses the same [catalog](../src/catalog.mjs) and [practice URL encoder](../src/practice-link.mjs)
as the explorer. Each page has its own social preview metadata and JSON-LD.
The app description includes its author, free price, features and software license.
Charts identify the educational content license. A free price alone does not qualify
an app for Google’s review-based rich result. [Google’s software app requirements](https://developers.google.com/search/docs/appearance/structured-data/software-app)

To point someone to a particular scale, share the browser address after choosing
a practice setup. A practice link carries the musical setup in the query string.
For example, a Portuguese link to A minor pentatonic opens
`/pt/?key=A&scale=minor-pentatonic`. These configurations share the canonical
URL of their language edition. Older links with `?lang=pt`
or other supported language codes still work. [Practice link examples](../README.md#start-with-a-scale)

## Public discovery files

- The sitemap lists 18 canonical pages across the six languages.
  Practice queries, row fragments and PDFs generated for an individual practice session
  stay out of the sitemap. [Production sitemap](https://tukany.com/sitemap.xml)
- The wildcard rule allows all public pages, scripts and styles, including access
  by OAI-SearchBot. Before changing a CDN or firewall, check that it also permits
  search crawlers. OpenAI has separate controls for search and training.
  [robots.txt](https://tukany.com/robots.txt) · [OpenAI crawler documentation](https://platform.openai.com/docs/bots)
- The optional Markdown directory gives assistants a short account of the tool
  and direct links to its editions. The [full text catalog](https://tukany.com/llms-full.txt)
  contains the English formulas, pitches and playable examples. The build
  [generates it](../scripts/llms.mjs) from the music model. Individual services
  choose whether to use it. [llms.txt](https://tukany.com/llms.txt) · [llms.txt proposal](https://llmstxt.org/)

## Verify a release

Run the discovery and build tests, then serve the generated files locally.

```sh
node --test tests/discovery-files.test.mjs tests/build.test.mjs
node scripts/build.mjs
node scripts/serve.mjs
```

Open a translated edition such as `http://127.0.0.1:4173/pt/` and view its
page source. Check the document language, translated title, canonical URL,
language alternates, and social image. Follow both chart links. In the scale
chart, choose A and open minor pentatonic on bass. Check for A, C, D, E and G.
In the tuning chart, check the six-string Drop D pitches against the explorer.
Repeat these checks on the HTTPS production addresses after GitHub Pages deploys the
build. If the domain serves a registrar landing page, check its DNS records and
the repository’s Pages custom domain. [GitHub Pages domain setup](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

When adding an edition, update the [chart paths](../src/site.mjs),
[localized answers](../src/discovery-copy.mjs), README and agent directory.
[Language catalog](../src/locales.mjs) ·
[Sitemap generator](../scripts/sitemap.mjs)

The earlier English, Portuguese, and Spanish practice and scale-reference
articles have been retired. Keep their HTML and Markdown URLs out of the
sitemap and the agent directory. Expect a 404 for a retired article unless
a page covers the same material and can serve as its permanent redirect
target. [Google’s guidance on moving content](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)

## Keep public listings consistent

GitHub stores the repository’s **About** section separately from the README.
Check that its website points to [tukany.com](https://tukany.com/) and that the
description matches the current release. For example, a short listing can read
“Free interactive guitar and bass scale finder in six languages. Hear notes,
explore alternate tunings and print left- or right-handed fretboard diagrams.”
Topics such as `guitar-scales`, `bass-guitar`, `fretboard` and `alternate-tunings`
describe the musical use of the project alongside its implementation.

## Submit the deployed sitemap

1. In Google Search Console, select the verified Domain property for
   `tukany.com`. If the domain is new to the account, add the property and put
   its DNS verification record at the domain provider. Keep the record after
   verification. [Google site ownership verification](https://support.google.com/webmasters/answer/9008080)
2. Submit `https://tukany.com/sitemap.xml` under **Sitemaps**, or check the last
   read date and processing status if it is already listed. Inspect one or more
   translated pages with **URL Inspection**. The live test checks what Google
   can fetch now. The indexed report shows the last crawl and the canonical
   Google selected. [Google sitemap submission](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [URL Inspection](https://support.google.com/webmasters/answer/9012289)
3. In Bing Webmaster Tools, import the verified Google property and sitemap,
   or use Bing’s own verification. Confirm the production sitemap appears in
   the site’s **Sitemaps** report. [Bing’s import instructions](https://blogs.bing.com/webmaster/2019/9/Import-sites-from-Search-Console-to-Bing-Webmaster-Tools/)

A sitemap helps search engines discover these URLs. Each engine decides which
pages to index and when to show them. Use Search Console’s **Page indexing**
report to check coverage, then filter **Performance** by page and query to see
which editions attract impressions and clicks. Bing’s **AI Performance** report
shows citation activity in supported Microsoft AI experiences. [Google on sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview) · [Search Console reports](https://support.google.com/webmasters/answer/10267942) · [Bing AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/)

Compare the first 28 days after indexing with the following 28 days. Track
non-brand queries by intent, such as “bass scale chart”, “Drop D tuning notes”
and “escalas de guitarra para canhotos”. Inspect which page attracted each visit.
For a query with impressions but few clicks, check whether the title describes
what the player can actually do on that page. For recurring questions with
incomplete answers, add a worked example and a reproducible practice link.
[Google’s guidance for AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
