# Yen Chang's Resume

A single-page, static résumé for Yen Chang. The résumé remains the source of truth; this site is a fast, public scan of the same information.

## Stack

- **Astro + TypeScript (strict):** static HTML-first output with small, maintainable components.
- **Native CSS + a small inline preference script:** responsive layout, system light/dark themes, restrained transitions, and reduced-motion support. There is no client-side framework or runtime API.
- **Recursive variable font:** self-hosted as a 55 KB Latin WOFF2 under the [SIL Open Font License 1.1](public/fonts/RECURSIVE-OFL-1.1.txt). It is used proportionally for readable copy; system monospace is reserved for metadata labels.
- **Playwright + axe-core:** browser smoke, accessibility, and desktop/narrow visual-baseline coverage.

No analytics, embeds, trackers, CMS, database, authentication, or client-side application framework are included.

## Local setup

Node 22.23.4+ is required by Astro. This project pins pnpm in `package.json` and is intended to be run through Corepack.

```sh
corepack enable
corepack pnpm install
corepack pnpm dev
```

If Corepack is unavailable in a local Node installation, install/enable Corepack using that Node distribution's documented method, then run the commands above. Do not substitute a global pnpm version.

## Commands

```sh
pnpm dev                  # local development server
pnpm check                # Astro + TypeScript checks
pnpm lint                 # ESLint
pnpm format               # Prettier verification
pnpm build                # static production build
pnpm preview              # serve the built site
pnpm test                 # Playwright smoke + axe + visual comparisons
pnpm test:visual:update   # intentionally regenerate visual baselines
```
