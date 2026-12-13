# Self-hosted fonts

Every typeface the site uses lives here and is loaded with `next/font/local`.
Nothing is downloaded from Google Fonts at build time, so a slow or failing
Google response can no longer break a Vercel deploy.

- Files are the Latin subsets (covers Spanish, Portuguese and English) from
  [Fontsource](https://fontsource.org), which republishes the Google Fonts
  binaries. Each folder carries the family's licence (`OFL.txt`).
- Variable fonts (`*-wght-*`, `*-opsz-*`) cover every weight in one file.
  Poppins, Instrument Serif and Lilita One ship as static weights.
- To add a family: copy the `*-latin-*.woff2` file(s) into a new folder here,
  add its `OFL.txt`, and point a `localFont({ src })` call at it.

Brand fonts owned by a single landing stay next to that landing
(e.g. `src/app/beiked/fonts/`).
