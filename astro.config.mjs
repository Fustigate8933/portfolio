import { defineConfig } from 'astro/config';

/**
 * The writer UI is a local authoring tool. Its page and endpoint live outside
 * `src/pages` and are injected only for the dev command, so a production build
 * has no `/admin` or `/api/admin/posts` route at all.
 */
const devOnlyAdmin = {
  name: 'dev-only-admin',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command !== 'dev') return;
      injectRoute({ pattern: '/admin', entrypoint: './src/dev/admin.astro' });
      injectRoute({ pattern: '/api/admin/posts', entrypoint: './src/dev/admin-api.ts' });
    },
  },
};

export default defineConfig({
  output: 'static',
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light-high-contrast',
        dark: 'everforest-dark',
      },
      defaultColor: false,
    },
  },
  integrations: [devOnlyAdmin],
});
