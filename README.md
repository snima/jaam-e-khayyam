# جام خیام · Jaam-e-Khayyam

A Persian, right-to-left poetry and reflection website, built for GitHub Pages.

**Website:** https://snima.github.io/jaam-e-khayyam/

## Content and provenance

- 178 rubaiyat from [Ganjoor's Khayyam / Rubaiyat collection](https://ganjoor.net/khayyam/robaee/). Its index identifies the selection and correction as Mohammad Ali Foroughi and Qasem Ghani.
- Retrieved on **2026-12-21**. All four original lines are extracted directly from the source article's `m1` / `m2` verse elements. User comments, modern paraphrases, and Ganjoor's AI summaries are not imported.
- `assets/poems.json` retains each source URL, original number, a digest of its four lines, and the source's multiple-attribution flag. **28 entries** were flagged as attributed to multiple poets at retrieval.
- Inclusion in the collection does **not** establish certain authorship by Omar Khayyam. Textual variants and disputed attributions exist. The website explicitly states this.
- The ornamental quote in the hero is the first line of [rubai 66](https://ganjoor.net/khayyam/robaee/sh66).
- `assets/reflections.json` is contemporary editorial writing, entirely separate from the source poems. 36 individual readings and shared thematic prompts for the other entries are visibly distinguished. These are literary prompts, not scholarly commentary, quotations from Khayyam, or predictions. Nothing is generated at runtime by AI.
- The original historical poetry is in the public domain. Links credit Ganjoor as the digital textual source. Modern explanatory material from Ganjoor is not republished.

## Features

Random selection (avoiding immediate repeats), permanent links such as `#r66`, Persian/Arabic character normalization for search, complete collection browsing, browser-local bookmarks, copying with source attribution, and sharing a direct poem link. No account, analytics, backend, or external runtime dependency. Intentions are never collected.

Fonts are self-hosted **Vazirmatn** and **Noto Naskh Arabic**, distributed under the SIL Open Font License; the license texts are in `assets/`. The observatory / cup illustration is original SVG markup.

## Local preview

From the repository root:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. Use an HTTP server rather than opening `index.html` directly, because poetry data is loaded with `fetch`.

## Verification

```sh
node --check assets/app.js
python3 scripts/verify.py
```

The integrity check covers collection completeness, source-link/number correspondence, original line digests, attribution counts, reflection coverage, and all local asset references. To recheck a small source sample without replacing data:

```sh
python3 scripts/verify.py --online
```

`python3 scripts/import_ganjoor.py` retrieves the source collection. The importer refuses changes in existing poem text or in the collection size and requires manual review. Updating the source is deliberately not automatic. `scripts/build_reflections.py` builds the separate editorial file.

## Deployment

GitHub Pages: **Settings → Pages → Deploy from a branch → main → / (root)**.

This is buildless HTML/CSS/JavaScript. `.nojekyll` disables Jekyll processing. All runtime URLs are relative, so deployment beneath `/jaam-e-khayyam/` works.
