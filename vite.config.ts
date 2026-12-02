import { defineConfig } from 'vite';

/**
 * BASE_PATH is the folder the site is served from.
 *  - Local dev / custom domain / user site (username.github.io): '/' (default)
 *  - GitHub Pages project site (username.github.io/repo-name/): '/repo-name/'
 *    The deploy workflow (.github/workflows/deploy.yml) sets this automatically.
 */
export default defineConfig({
  base: process.env.BASE_PATH || '/',
});
