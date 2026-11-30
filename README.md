# Yen Chang — résumé site

A single-page, static résumé companion for Yen Chang. The résumé remains the source of truth; this site is a fast, public scan of the same information.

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

### First browser-test run

Playwright requires its browser once per machine:

```sh
pnpm exec playwright install chromium
pnpm build
pnpm test:visual:update
pnpm test
```

`test:visual:update` is deliberate: review the generated baseline image before committing it. The normal `pnpm test` command compares against the committed baseline for both desktop Chrome and an iPhone 13-sized viewport.

## Theme preference

The compact header control offers **System** (the default), **Light**, and **Dark**. System follows the operating-system colour preference. An explicit selection is saved in local storage and applied in the document head before the page paints. Without JavaScript, the control is hidden and the readable system-colour CSS fallback remains active.

## Content updates

Canonical content is `/mnt/ianch-Secondary/resume/Ian_s_Resume.pdf` in the source environment. Update `src/pages/index.astro` only after updating or confirming that résumé. Keep every public claim, role, metric, and link grounded in that résumé.

The source PDF contains a phone number; it is intentionally not copied, linked, or displayed here. No local project repository is presented as a public case study.

### Resume-to-site mapping

| Résumé section                                               | Site section             |
| ------------------------------------------------------------ | ------------------------ |
| Contact, University of Waterloo                              | intro, Education, footer |
| vLLM Inference Engine; High-Frequency ML Trading Engine      | Selected work            |
| TSMC; both Capital One internships; Oberlin College research | Experience               |
| Skills                                                       | Technical focus          |

## Architecture

- `src/pages/index.astro` — all résumé-approved content and semantic page structure.
- `src/layouts/BaseLayout.astro` — document metadata, favicon, and skip link.
- `src/components/SectionHeading.astro` — consistent section-label treatment.
- `src/styles/global.css` — tokens, theme, responsive composition, focus and reduced-motion styles.
- `tests/home.spec.ts` — browser smoke, axe scan, and screenshot assertions.
- `docs/quality-gates.md` — pre-deployment validation and Lighthouse guidance.

## Deployment and DNS (deferred)

This repository deliberately has no host, DNS, analytics, or deployment configuration. When a host is chosen, deploy the `dist/` directory produced by `pnpm build`, then configure the host's custom-domain and DNS instructions. Verify HTTPS, redirects, the production browser test target, and the quality gates before announcing the URL.
