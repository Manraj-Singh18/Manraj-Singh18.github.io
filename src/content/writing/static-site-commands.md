---
title: "Static Site Commands I Actually "
description: >-
  The small set of shell commands and Astro CLI invocations that keep this site
  building, previewing and deploying without ceremony.
pubDate: 2026-11-18
category: Tooling
tags:
  - Astro
  - CLI
  - Tooling
---
Every static site ends up with a handful of commands typed hundreds of times. Mine is no different, but the set is smaller than you'd expect. This post is a cheat sheet for future me, written down because muscle memory is a terrible storage medium.

## The daily three

Development, checking, and shipping are three separate verbs, and each has one command:

```bash
npm run dev      # astro dev — live-reload server on localhost:4321
npm run build    # astro build — static output into dist/
npm run preview  # astro preview — serve dist/ locally to sanity-check
```

The important habit is `build` + `preview` before every push. The dev server is forgiving in ways production is not: broken links, missing images and bad frontmatter all fail loudly at build time instead of silently on the live site.

## Content collections keep you honest

Frontmatter errors used to be my most common build failure. Content collections with a Zod schema turned that from a runtime mystery into a build-time error with a line number:

```ts
const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    pubDate: z.coerce.date(),
    tags: z.array(z.string()).default([]),
  }),
});
```

Now if I typo `pubDate` in a markdown file, the build tells me exactly which file and field is wrong. `z.coerce.date()` quietly accepts both `2026-11-18` and full ISO timestamps, which removed another class of mistake.

## The one-off utilities

Two commands I reach for weekly and always re-derive from `--help`:

```bash
# check which pages link to a page before renaming it
grep -rn "old-slug" src/ --include="*.astro"

# inspect what actually shipped
find dist -name "*.html" | xargs grep -l "search-string"
```

Neither is clever; both save me from deploying a renamed slug with three dangling links.

## Sitemap and the boring deploy

The `@astrojs/sitemap` integration generates `sitemap-index.xml` at build time from the `site` config value — one integration, zero code. Deployment is `astro build` followed by pushing `dist/` to the `gh-pages` branch, which GitHub Pages serves as-is. The whole pipeline is two commands, which means it actually gets run.

## Takeaway

The fewer commands a workflow has, the more likely it is to be followed. Dev, build, preview, deploy — four verbs, four commands, and a schema that yells at me before anything reaches production.
