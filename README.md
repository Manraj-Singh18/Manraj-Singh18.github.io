# Manraj Singh — Personal Portfolio (Astro)

A personal engineering portfolio built with **Astro v5** per the design spec in
`website.md`: black background with brown accents, JetBrains Mono typography,
dark/light theme toggle, and fully responsive layout.

## Pages

| Route | Description |
| --- | --- |
| `/` | Hero (two-column), Interests chips, Featured Projects, Recent Writing, Now section |
| `/about/` | Bio with quick-facts sidebar |
| `/projects/` | Project card grid with status badges (ongoing/completed) |
| `/contributions/` | Contribution blocks with GitHub avatars and tech badges |
| `/writing/` | Article list with 280px sidebar: archive, category filters, tag filters, live search |
| `/writing/[slug]/` | Article page with tags and related articles (5 sample posts) |
| `/rss.xml` | RSS feed |
| `404` | Not-found page |

Plus auto-generated `sitemap-index.xml` via `@astrojs/sitemap`.

## Commands

```bash
npm install       # install dependencies
npm run dev       # dev server at localhost:4321
npm run build     # static build into dist/
npm run preview   # serve dist/ locally
```

## Deploy

`dist/` is pure static output — deployed on GitHub Pages from the `main`
branch (root). The `site` value in `astro.config.mjs` is already set to
`https://manraj-singh18.github.io`. This branch holds the full Astro source.

## Theme

Design tokens live in `src/styles/global.css` as CSS variables. The theme
toggle (header, right side) switches `data-theme` on `<html>` and persists to
`localStorage`; the pre-paint inline script in `BaseLayout.astro` prevents
flash-of-wrong-theme. Logos are SVGs with dark (`/logo.svg`) and light
(`/logo-light.svg`) variants swapped via CSS. Fonts load from Google Fonts
(Inter + JetBrains Mono).

## Content

- Projects & contributions data: `src/data/site.js`
- Articles: `src/content/writing/*.md` (Zod-validated frontmatter in `src/content.config.ts`)
- Replace the sample personal details (GitHub/LinkedIn/email URLs) with your own.
