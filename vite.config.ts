import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import { contentSecurityPolicy } from './csp-plugin.js';
import { htmlPartials } from './html-partials.js';

export default defineConfig({
  base: '/video-games-catalog/',
  plugins: [
    htmlPartials(resolve(import.meta.dirname, 'partials')),
    contentSecurityPolicy('http://localhost:3000'),
  ],
  build: {
    rolldownOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        details: resolve(import.meta.dirname, 'details.html'),
        admin: resolve(import.meta.dirname, 'admin.html'),
        adminEdit: resolve(import.meta.dirname, 'admin-edit.html'),
        about: resolve(import.meta.dirname, 'about.html'),
        notFound: resolve(import.meta.dirname, '404.html'),
      },
    },
  },
  test: {
    environment: 'jsdom',
  },
});
