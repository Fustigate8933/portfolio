# Quality gates

## Required before a deployment

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm lint
pnpm format
pnpm build
pnpm test
```

Review any visual-baseline change with intent. Regenerate it only with `pnpm test:visual:update`; do not use baseline updates to mask a regression.

## Manual browser checks

Review the built site at a desktop viewport and a narrow mobile viewport:

- all header, résumé, professional, email, and back-to-top links work;
- keyboard focus is visible, skip link reaches `main`, and reading order is sensible;
- system light and dark themes have legible text and rules;
- reduced-motion preference removes smooth scrolling and shortens transitions;
- there is no phone number or unsourced claim.

## Lighthouse (advisory gate)

Lighthouse is not committed as a brittle local dependency. Against a production-like preview or deployed URL, run Chrome DevTools Lighthouse in both color schemes and retain the report with release notes. Investigate any avoidable Accessibility, Best Practices, or SEO failure, and treat performance as a regression signal rather than a fixed score: local machine/network conditions change the score.

Before using a public URL, ensure the page has a unique title, meta description, semantic landmarks, accessible link names, and no blocked static assets.
