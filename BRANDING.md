# Tukany branding

[Tukany's toucan](public/assets/tukany-logo.svg) and
[wordmark](public/assets/tukany-wordmark.svg) are the editable SVG originals.
The toucan is 75% of the wordmark's SVG height in the header, footer, and
printable charts and guides. Its wing starts just above the capital T, and its
tail lines up with the foot of the T. The y descends below the tail.
Charcoal (`#12171B`) colors the plumage and lettering, and orange (`#D85A16`)
colors the musical note. In dark mode, cream (`#FAF8F2`) colors the plumage and
lettering, with the orange note on a transparent background.

## Printable charts and guides

The [PDF renderer](src/pdf.mjs) reads the paths and fills from both SVGs.
Keep the view boxes and vector paths intact when editing the artwork.
The wordmark is 44 points high on a chart or reading guide and 68 points
on a book cover. Leave room to its left for translated titles and instrument
details. The printed mark uses charcoal and orange in either app theme.

Check the [one-page reference](docs/assets/pdf-reference.png) and generate
a [12-key guide](README.md#generate-a-pdf) to inspect the cover and interior.
Try both A4 and US Letter with a long translated name. Verify that the full
logo clears the title and remains inside the page margins.

## Browser and social artwork

After updating either SVG, regenerate the dark-mode logo, favicons,
home-screen icons, and social preview before building the site. From the
repository root, run

```sh
python -m pip install -r scripts/requirements.txt
python scripts/brand-assets.py
npm run build
```

The browser favicon gains a cream background in dark tabs. Safari pinned tabs
use an orange silhouette of the toucan. The launcher PNGs
have an opaque background and padding for circular or rounded masks. The
1200 × 630 share image stacks the marks and offsets the bird to the right so
its body sits over the center of the lettering. Both marks fit within the
central square crop. The [full preview](public/assets/tukany-social.jpg)
includes an electric guitar on the right.

The [site metadata](src/site.mjs) uses the same preview across languages.
If the composition changes, update the image descriptions in the six
translations and check the dimensions in [the page head](scripts/homepage.mjs)
and JSON-LD. Verify the [published card and canonical URL](docs/discovery.md#seo-and-social-previews)
after deployment. The [screenshot guide](docs/assets/README.md) lists the
desktop and phone views used in the project documentation.
