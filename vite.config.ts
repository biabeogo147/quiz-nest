import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import { parseEnv } from './src/app/env'
import webHeaders from './windows/headers.json'
import { version } from './package.json'

export default defineConfig(({ mode }) => {
  const native = mode === 'native'
  const windows = mode === 'windows'
  const { VITE_APP_NAME: name } = parseEnv(
    native ? {} : loadEnv(mode, process.cwd(), windows ? 'VITE_APP_NAME' : 'VITE_'),
  )
  return {
    define: { 'import.meta.env.APP_VERSION': JSON.stringify(version) },
    envPrefix: native || windows ? ['VITE_APP_NAME'] : 'VITE_',
    build: {
      outDir: native ? 'dist-native' : windows ? 'dist-windows' : 'dist',
      license: windows && { fileName: 'licenses.md' },
    },
    publicDir: native ? false : 'public',
    server: {
      fs: {
        deny: [
          '.env',
          '.env.*',
          '*.{crt,pem}',
          '**/.git/**',
          '**/client_secret*.json',
          '**/google.json',
        ],
      },
    },
    preview: {
      host: '127.0.0.1',
      port: 4173,
      strictPort: true,
      headers: webHeaders,
    },
    // Include standalone core modules in Vite's initial dependency scan.
    optimizeDeps: {
      entries: [
        'index.html',
        'src/core/markdown/parser.ts',
        'src/core/markdown/render.ts',
        'src/data/repositories/index.ts',
      ],
    },
    plugins: [
      react(),
      tailwindcss(),
      (native || windows) && {
        name: 'material-symbols-license',
        async generateBundle() {
          const { readFile } = await import('node:fs/promises')
          this.emitFile({
            type: 'asset',
            fileName: 'material-symbols.LICENSE.txt',
            source:
              'Material Symbols Outlined, Google. Glyph subset for Quiz Studio.\n' +
              (await readFile('src/components/stitch/symbols.LICENSE.txt', 'utf8')),
          })
        },
      },
      windows && {
        name: 'portable-google-config',
        transformIndexHtml() {
          return [
            {
              tag: 'script',
              attrs: { src: '/local-config.js' },
              injectTo: 'head-prepend' as const,
            },
          ]
        },
      },
      native && {
        name: 'offline-native-shell',
        transformIndexHtml(html: string) {
          return html
            .replace(
              '<head>',
              `<head>
          <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://www.googleapis.com; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'">`,
            )
            .replace(/<link rel="(?:apple-touch-icon|icon)"[^>]*>/g, '')
        },
        async generateBundle() {
          const { readFile } = await import('node:fs/promises')
          this.emitFile({
            type: 'asset',
            fileName: 'bird.svg',
            source: await readFile('public/bird.svg'),
          })
        },
      },
      !native &&
        VitePWA({
          injectRegister: false,
          registerType: 'prompt',
          scope: '/',
          manifest: {
            name,
            short_name: 'Quiz Studio',
            id: '/',
            scope: '/',
            lang: 'vi',
            start_url: '/',
            display: 'standalone',
            background_color: '#FBF9F3',
            theme_color: '#0047AF',
            icons: [
              { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
              { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
              {
                src: '/maskable-512.png',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'maskable',
              },
            ],
          },
          workbox: {
            clientsClaim: true,
            skipWaiting: false,
            importScripts: ['/update-guard.js'],
            globPatterns: ['**/*.{html,css,js,woff2,svg,png,webmanifest}'],
            ignoreURLParametersMatching: [],
            navigateFallback: 'index.html',
            navigateFallbackDenylist: [
              /^\/(api|oauth|auth)(\/|\?|$)/,
              /[?&](access_token|code|id_token)=/,
            ],
          },
        }),
    ],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    test: { include: ['src/**/*.test.ts'] },
  }
})
