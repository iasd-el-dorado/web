// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Dominio canónico registrado en Route 53 y conectado a AWS Amplify Hosting.
export default defineConfig({
  site: 'https://iasdeldoradoquito.com',
  build: {
    inlineStylesheets: 'always'
  },
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/gracias') && !page.includes('/og-card')
    })
  ],
  vite: {
    plugins: [tailwindcss()]
  }
});
