import { mkdirSync, writeFileSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite-plus';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_SITE_URL = 'https://css-animation-playground.gvaste.dev/';
const GITHUB_PAGES_SITE_URL = 'https://gvastethecreator.github.io/css-animation-playground/';

const isGitHubPages = process.env.GITHUB_PAGES === 'true';
const rawBase = process.env.APP_BASE || (isGitHubPages ? '/css-animation-playground/' : '/');
const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
const siteUrl = (process.env.SITE_URL || (isGitHubPages ? GITHUB_PAGES_SITE_URL : DEFAULT_SITE_URL)).replace(
  /\/?$/,
  '/',
);

export default defineConfig({
  base,
  server: {
    port: 3000,
    host: process.env.VITE_HOST || '127.0.0.1',
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'site-url',
      transformIndexHtml(html) {
        return html.replaceAll(DEFAULT_SITE_URL, siteUrl);
      },
      writeBundle(options, bundle) {
        const index = bundle['index.html'];
        if (!index || index.type !== 'asset' || typeof index.source !== 'string') throw new Error('Missing index.html');
        const es = index.source
          .replace('lang="en"', 'lang="es"')
          .replace(/<script>[^<]*navigator\.languages[^<]*<\/script>/, '')
          .replace(
            /<(?:meta|link|title)\s[^>]*data-es="([^"]+)"[^>]*>(?:[^<]*<\/title>)?/g,
            (tag: string, text: string) =>
              tag.startsWith('<title')
                ? tag.replace(/>[^<]*</, '>' + text + '<')
                : tag.replace(/(content|href)="[^"]*"/, '$1="' + text + '"'),
          );
        const dir = path.join(options.dir ?? 'dist', 'es');
        mkdirSync(dir, { recursive: true });
        writeFileSync(path.join(dir, 'index.html'), es);
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(rootDir, '.'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    coverage: {
      reporter: ['text', 'json', 'html'],
      include: ['utils/**', 'hooks/**', 'store/**', 'easing.ts', 'components/**'],
      reportsDirectory: './coverage',
    },
  },
  fmt: {
    semi: true,
    singleQuote: true,
    trailingComma: 'all',
    printWidth: 120,
    tabWidth: 2,
  },
  lint: {
    options: {
      typeAware: true,
      typeCheck: true,
    },
    ignorePatterns: ['dist', 'node_modules', 'logs', '*.config.*'],
    rules: {
      'no-debugger': 'error',
      eqeqeq: 'error',
      'no-var': 'error',
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalizedId = id.replace(/\\/g, '/');

          if (normalizedId.includes('/node_modules/react/') || normalizedId.includes('/node_modules/react-dom/')) {
            return 'vendor-react';
          }

          if (normalizedId.includes('/node_modules/three/')) {
            return 'vendor-three';
          }

          return undefined;
        },
      },
    },
  },
});
