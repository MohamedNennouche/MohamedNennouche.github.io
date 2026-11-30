// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // Adresse publique du site (à changer si vous utilisez un domaine personnel).
  site: 'https://mohamednennouche.github.io',
  trailingSlash: 'always',
  integrations: [sitemap()],
  prefetch: { prefetchAll: true },
});
