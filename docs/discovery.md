# How players and crawlers find Tukany

Tukany publishes an interactive fretboard, a scale chart and a tuning chart in
11 languages. A player can read the practice answers and both tables without
running JavaScript. Playback, transposition, instrument editing and PDF
generation run in the browser.

## Choose a link to share

| Reader’s question                                  | Best destination                                                                                                     | What the reader can check                                          |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| What notes are in A minor pentatonic?              | [A minor pentatonic, Pattern 1](https://tukany.com/?key=A&scale=minor-pentatonic&pattern=two-per-string-1#fretboard) | A, C, D, E and G on the neck and staff                             |
| How do I read a scale formula?                     | [Scale degrees and accidentals](https://tukany.com/#answer-scale-formula)                                            | Why ♭3 and ♯4 above C give E♭ and F♯                               |
| How does minor blues differ from minor pentatonic? | [Minor blues in the scale chart](https://tukany.com/scale-chart/#minor-blues)                                        | The added ♭5, between 4 and 5                                      |
| What are the strings in Drop D?                    | [Six-string guitar in Drop D](https://tukany.com/tuning-chart/#guitar-drop-d)                                        | D2 A2 D3 G3 B3 E4 from low to high                                 |
| How do I practice with the band?                   | [Backing track answer](https://tukany.com/#answer-backing)                                                           | How to follow a changing chord root                                |
| Which PDF should I choose?                         | [Download options explained](https://tukany.com/#answer-downloads)                                                   | One chart, all 12 keys, one family or the full catalog             |
| Can I print a custom scale?                        | [A custom pentatonic formula](https://tukany.com/?key=A&formula=1+b3+4+5+b7#pdf-export)                              | The one-page chart and transposition guide accept custom intervals |
| What should I save before a trip?                  | [Offline practice](https://tukany.com/#answer-offline)                                                               | How to prepare the app, backing sounds and PDF fonts               |

A URL with `key=` starts a portable setup. Without a setup, the explorer can
resume preferences stored on the reader’s device. To share an exercise, select
the scale, tuning, pattern and band settings, then choose **Copy practice link**.
Paper size, theme and volume stay on the device. [Practice link examples](../README.md#start-with-a-scale)

The browser builds each PDF on request. Link to the setup and name the download
option in the lesson. For example, open [C major on guitar](https://tukany.com/?key=C#pdf-export)
and choose **Transposition guide** to practice major in all 12 keys. Choose
**Major & modes** to compare seven scales with C held constant.
[Printable guides](../README.md#printable-guitar-and-bass-guides)

## Language editions

| Edition                    | Explorer                                   | Scale chart                                                     | Tuning chart                                                            |
| -------------------------- | ------------------------------------------ | --------------------------------------------------------------- | ----------------------------------------------------------------------- |
| English · `en-US`          | [English](https://tukany.com/)             | [Scale chart](https://tukany.com/scale-chart/)                  | [Tuning chart](https://tukany.com/tuning-chart/)                        |
| Português · `pt-BR`        | [Português](https://tukany.com/pt/)        | [Tabela de escalas](https://tukany.com/pt/tabela-de-escalas/)   | [Tabela de afinações](https://tukany.com/pt/tabela-de-afinacoes/)       |
| Español · `es-ES`          | [Español](https://tukany.com/es/)          | [Tabla de escalas](https://tukany.com/es/tabla-de-escalas/)     | [Tabla de afinaciones](https://tukany.com/es/tabla-de-afinaciones/)     |
| Italiano · `it-IT`         | [Italiano](https://tukany.com/it/)         | [Tabella delle scale](https://tukany.com/it/tabella-scale/)     | [Tabella delle accordature](https://tukany.com/it/tabella-accordature/) |
| Français · `fr-FR`         | [Français](https://tukany.com/fr/)         | [Tableau des gammes](https://tukany.com/fr/tableau-des-gammes/) | [Tableau des accordages](https://tukany.com/fr/tableau-des-accordages/) |
| Deutsch · `de-DE`          | [Deutsch](https://tukany.com/de/)          | [Tonleitertabelle](https://tukany.com/de/tonleitertabelle/)     | [Stimmungstabelle](https://tukany.com/de/stimmungen/)                   |
| 日本語 · `ja-JP`           | [日本語](https://tukany.com/ja/)           | [スケール一覧](https://tukany.com/ja/scale-chart/)              | [チューニング一覧](https://tukany.com/ja/tuning-chart/)                 |
| 简体中文 · `zh-CN`         | [简体中文](https://tukany.com/zh/)         | [音阶表](https://tukany.com/zh/scale-chart/)                    | [调弦表](https://tukany.com/zh/tuning-chart/)                           |
| 한국어 · `ko-KR`           | [한국어](https://tukany.com/ko/)           | [스케일 표](https://tukany.com/ko/scale-chart/)                 | [튜닝 표](https://tukany.com/ko/tuning-chart/)                          |
| Bahasa Indonesia · `id-ID` | [Bahasa Indonesia](https://tukany.com/id/) | [Tabel tangga nada](https://tukany.com/id/scale-chart/)         | [Tabel setelan senar](https://tukany.com/id/tuning-chart/)              |
| Русский · `ru-RU`          | [Русский](https://tukany.com/ru/)          | [Таблица гамм](https://tukany.com/ru/scale-chart/)              | [Таблица строев](https://tukany.com/ru/tuning-chart/)                   |

Practice links use the same scale IDs in every language. Compare A minor pentatonic
in [Portuguese](https://tukany.com/pt/?key=A&scale=minor-pentatonic)
and [Japanese](https://tukany.com/ja/?key=A&scale=minor-pentatonic).

The browser still accepts a `lang` parameter and moves the selected language
into the path. For example, `/ja/?key=A&scale=minor-blues&lang=ru#fretboard`
becomes `/ru/?key=A&scale=minor-blues#fretboard`. Switching languages preserves
the musical setup, fragment and any hosting prefix such as `/tukany/`.
English uses the root path. Share the resulting address so a reader or
preview service gets the correct language even without JavaScript.

## SEO and social previews

Each HTML page has a unique title, description, single main heading and
absolute, self-referencing canonical URL. The explorer’s canonical groups
practice queries under the language edition. Keep query URLs accessible so
a crawler can see the canonical. [Google’s canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)

The [HTML head](../scripts/homepage.mjs) and [XML sitemap](../scripts/sitemap.mjs)
use the same [language alternates](../src/site.mjs). Each set includes its
own URL, the other editions of that page and the corresponding English
page as `x-default`. The `hreflang` codes target languages, while HTML `lang`
and Open Graph locales identify regional wording. A French tuning chart must
point to the other tuning charts. [Google’s localized page examples](https://developers.google.com/search/docs/specialty/international/localized-versions)

Open Graph and X cards use the localized page text and image description.
The shared [1200 × 630 preview](../public/assets/tukany-social.jpg) shows the
Tukany marks beside an electric guitar. Follow the [branding guide](../BRANDING.md)
when changing the artwork. [Open Graph metadata](https://ogp.me/)

### Structured data

The [JSON-LD generator](../src/site.mjs) identifies Tukany as the site and
Lucas Marques as its author or publisher. Each English page points to its
translations through `workTranslation`. The translations refer back to the
English page of the same kind through `translationOfWork`.

- The explorer is a `WebPage` whose main entity is the free `WebApplication`.
  Its `hasPart` array contains a [Question](https://schema.org/Question) for
  each visible practice question. The question ID links to its section and
  `acceptedAnswer.text` matches the answer a reader can expand.
- Each chart is a `CollectionPage`. Its [breadcrumb](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb)
  leads from the localized explorer to the chart. Each [Table](https://schema.org/Table)
  represents one scale family or instrument and string count. Its `mainEntity`
  is an ordered [ItemList](https://schema.org/ItemList) with a name, position
  and row link for each entry. Transposing a scale changes the displayed
  pitches while the row ID stays the same.

The [software license](../LICENSE) and [educational content license](../CONTENT-LICENSE.md)
apply to different parts of the site. Mark up only what visitors can verify.
[Google’s structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
explain why valid markup alone cannot guarantee a rich result.

## Answer engine optimization (AEO) and generative engine optimization (GEO)

Write each [localized answer](../src/discovery-copy.mjs) so a player can
check it independently. For example, frets 5 and 8 give A and C on the low
E string of a six-string guitar in standard tuning. Link to the exact setup
for a fingering, or to a [chart row](https://tukany.com/scale-chart/#minor-pentatonic)
for a formula. Document new musical conventions in [References](references.md).

The eight answer fragments are stable across languages. Append any of them
to an explorer URL to open a specific answer, such as [offline practice in Korean](https://tukany.com/ko/#answer-offline).
The browser opens the linked question on arrival. With JavaScript off,
select the question to expand it.

| Topic                        | Fragment                   |
| ---------------------------- | -------------------------- |
| A minor pentatonic on guitar | `#answer-minor-pentatonic` |
| Reading a scale formula      | `#answer-scale-formula`    |
| Fingering patterns           | `#answer-patterns`         |
| Tunings and handedness       | `#answer-tuning`           |
| Playing with a backing track | `#answer-backing`          |
| Choosing a PDF               | `#answer-downloads`        |
| Preparing for offline use    | `#answer-offline`          |
| Sharing a setup              | `#answer-share`            |

The explorer, Markdown guides and assistant files share three
[practice examples](../src/site.mjs). They open A minor pentatonic with
Pattern 1 on guitar, C major on left-handed five-string bass, and D natural
minor on four-string bass in Drop C. Check new examples with the
[practice link parser](../src/practice-link.mjs).

## Public discovery files

| File                                              | Contents                                                                                                                                  | Build source                                                                   |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| [robots.txt](https://tukany.com/robots.txt)       | One wildcard rule allows the public site and its assets. The sitemap URL is absolute.                                                     | [sitemap.mjs](../scripts/sitemap.mjs)                                          |
| [sitemap.xml](https://tukany.com/sitemap.xml)     | 33 canonical HTML pages with reciprocal language links                                                                                    | [sitemap.mjs](../scripts/sitemap.mjs)                                          |
| [llms.txt](https://tukany.com/llms.txt)           | One directory per language. The English directory at the root also lists every edition and its files.                                     | [llms.mjs](../scripts/llms.mjs)                                                |
| [llms-full.txt](https://tukany.com/llms-full.txt) | One catalog per language with practice answers and links, PDF choices, 67 formulas with notes on C and 44 tunings with sounding pitches   | [llms.mjs](../scripts/llms.mjs) and [localized text](../scripts/llms-copy.mjs) |
| [index.md](https://tukany.com/index.md)           | A Markdown companion for each of the 33 HTML pages, including the [French scale table](https://tukany.com/fr/tableau-des-gammes/index.md) | [llms.mjs](../scripts/llms.mjs) and [charts.mjs](../scripts/charts.mjs)        |

These are [build outputs](../scripts/build.mjs). Edit the source and rebuild.
The sitemap omits practice queries, fragments, Markdown, generated PDFs and
retired articles. It omits `lastmod` because a build timestamp cannot establish
when an individual page’s content last changed.
[Google’s sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

Each HTML document links to its own `index.md` with `rel="alternate"` and
`type="text/markdown"`. Its `rel="describedby"` link points to the directory
at the **explorer** path for that language. For example, the
[Japanese scale chart](https://tukany.com/ja/scale-chart/) links to
[its Markdown table](https://tukany.com/ja/scale-chart/index.md) and
[the Japanese directory](https://tukany.com/ja/llms.txt). That directory
links to [the full Japanese catalog](https://tukany.com/ja/llms-full.txt).

The [llms.txt proposal](https://llmstxt.org/) offers a convention for
services that read these files. [Google’s generative search guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
says Google Search ignores `llms.txt` and requires no special AI markup.
Keep the answers and charts in the public HTML so readers and crawlers can
reach them directly.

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

In another terminal, run `npm run check:discovery`. After publishing the
same build, run `npm run check:discovery -- https://tukany.com/`. The
[HTTP check](../scripts/check-discovery.mjs) compares 33 HTML pages, 33 Markdown
pages, 22 assistant files, the sitemap and crawl rules against `dist/`.
It flags redirects, errors, mismatched content types, unexpected HTML indexing
restrictions and stale documents. A passing check confirms what the server
delivers. Use the search engine reports below for actual indexing.

1. Open the [local sitemap](http://127.0.0.1:4173/sitemap.xml) and
   [root directory](http://127.0.0.1:4173/llms.txt). Check for 33 HTML URLs
   in the sitemap and links to all 11 catalogs in the directory. Absolute
   links use the production domain. To test locally, use the corresponding
   paths on the preview server.
2. Open [a legacy French practice link](http://127.0.0.1:4173/?lang=fr&key=A&scale=minor-pentatonic#answer-downloads).
   Check that the path becomes `/fr/`. Switch to German and reload. Confirm
   `/de/`, A minor pentatonic and the open PDF answer. Compare it with
   [German Markdown](http://127.0.0.1:4173/de/index.md) and the
   [German catalog](http://127.0.0.1:4173/de/llms-full.txt).
3. With JavaScript disabled, read the [Portuguese tuning chart](http://127.0.0.1:4173/pt/tabela-de-afinacoes/#guitar-drop-d)
   and verify the six pitches. Enable JavaScript, transpose the scale chart
   to A and follow minor pentatonic to the bass fretboard. Check A C D E G.
4. Compare the JSON-LD to the visible content in one explorer and one chart.
   Look for eight questions with matching answers. Check the chart breadcrumb
   and follow a list item to its row. Use the [Schema.org validator](https://validator.schema.org/)
   to inspect the full graph and [Google’s Rich Results Test](https://search.google.com/test/rich-results)
   to check supported search features.
5. After [GitHub Pages publishes](../.github/workflows/pages.yml), repeat
   the checks over HTTPS. Confirm that all sitemap URLs, Markdown files,
   directories and catalogs return 200 with the expected language and
   content. Verify the canonical and social image in page source. A registrar
   landing page can also return 200. [GitHub Pages custom domain setup](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

When adding an edition, update the [language registry](../src/locales.mjs),
[chart slugs](../src/site.mjs), interface labels, flags,
[answers](../src/discovery-copy.mjs), [assistant text](../scripts/llms-copy.mjs),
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
3. Compare two consecutive 28-day periods after indexing. In
   [Search Console](https://support.google.com/webmasters/answer/10267942),
   filter by URL prefix for a language edition and compare impressions
   and clicks by page and query.
   Look for searches such as “guitar scales in all 12 keys PDF” and “Drop D
   bass notes”. Compare the page that appeared with the answer the player
   needed. Review cited URLs and query phrases in [Bing AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/).
   A citation and a visit measure different things.

## Keep public listings consistent

The GitHub repository’s **About** text is separate from the README. Use
[the public homepage](https://tukany.com/) and the description in
[package.json](../package.json) when refreshing the listing. Relevant topics
include `guitar-scales`, `bass-guitar`, `fretboard` and `alternate-tunings`.
