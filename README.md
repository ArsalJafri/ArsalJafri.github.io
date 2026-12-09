# [arsaljafri.github.io ](https://arsaljafri.github.io)

Personal site and writing. Built with [Astro](https://astro.build), deployed to GitHub Pages.

## Run locally

```bash
npm install
npm run dev      # http://localhost:4321 (drafts are visible here)
npm run build    # production build into dist/ (drafts excluded)
npm run preview  # serve the production build
```

## Write and publish

Content is written in Obsidian, in `~/Documents/Obsidian/Portfolio/` (override with `PORTFOLIO_VAULT`):

- `Projects/*.md` → `/projects/<slug>`
- `Writing/*.md` → `/writing/<slug>`
- `Site.md` → the header: `name` and the menu labels `projects`, `writing`, `about` (also used as those pages' headings; URLs don't change)
- `Pages/Home.md` → the home page's tagline (frontmatter) and intro (body); `Pages/About.md` → the About page text above Contact
- `Templates/` holds the frontmatter for each; it is never published.

The slug is the note's file name in kebab-case. `![[image.png]]` embeds and `[[Note]]` links are
converted. Blank frontmatter fields are dropped. `draft: true` hides a post in production.

```bash
npm run sync      # copy the vault into src/content and public/images, then `npm run dev` to preview
npm run publish   # sync, build to validate, commit those paths, push (deploys)
npm test          # tests for the sync script
```

Blank `Site.md` fields fall back to `src/site.config.ts`.

`src/content/` and `public/images/` are generated from the vault: edit the notes, not these files.

### Frontmatter

Post: `title`, `description`, `date`, `kind` (`write-up` | `note`), `tags`, `project` (a project's
slug or `"[[Project Note]]"`), `draft`.

Project: `title`, `summary`, `status` (`in-progress` | `shipped`), `repo`, `demo`, `tags`,
`featured` (show on the home page), `order` (sort within status).

## Deploy

Pushing to `main` builds and deploys automatically (`.github/workflows/deploy.yml`).
One-time setup: **Settings → Pages → Source: GitHub Actions**.

## Customize

- Name, links, and the site description used in link previews: `src/site.config.ts`
- Colors, type scale, spacing: `src/styles/global.css`
- Social preview image: edit `design/og-default.svg`, then
  `rsvg-convert -w 1200 -h 630 design/og-default.svg -o public/og-default.png`

## Custom domain (later)

1. Add DNS records per the GitHub Pages docs.
2. Add `public/CNAME` containing the domain.
3. Update `site` in `astro.config.mjs` and enable **Enforce HTTPS** in Pages settings.
