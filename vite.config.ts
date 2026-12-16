import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      strategies: 'generateSW',
      registerType: 'prompt',
      injectRegister: false,
      pwaAssets: { disabled: false, config: true, htmlPreset: '2023', overrideManifestIcons: true, injectThemeColor: false },
      manifest: {
        name: 'Faragh',
        short_name: 'Faragh',
        description: 'Luangkan sepuluh ayat. Baca 10 ayat Al-Quran tiap malam. Ringan, offline, tanpa akun.',
        lang: 'id',
        theme_color: '#f5f0e4',
        background_color: '#f5f0e4',
        display: 'standalone',
        screenshots: [
          { src: 'screenshots/baca.png', sizes: '390x844', type: 'image/png', form_factor: 'narrow' },
          { src: 'screenshots/desktop.png', sizes: '1280x720', type: 'image/png', form_factor: 'wide' },
        ],
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // navigations go NetworkFirst; precached index.html is only the offline fallback
        navigateFallback: undefined,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'pages',
              networkTimeoutSeconds: 4,
              precacheFallback: { fallbackURL: 'index.html' },
            },
          },
          {
            urlPattern: /\/data\/\d+\.json$/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'quran-data',
              expiration: { maxEntries: 130, maxAgeSeconds: 60 * 60 * 24 * 60 },
            },
          },
        ],
      },
    }),
  ],
})
