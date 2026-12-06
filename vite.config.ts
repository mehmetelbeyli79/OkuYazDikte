import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Capacitor WebView'de ve alt klasörde barındırmada çalışması için göreli yol
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/*.png'],
      manifest: {
        name: 'OkuYaz — İlk Okuma Yazma',
        short_name: 'OkuYaz',
        description: '1. sınıf ilk okuma, yazma ve dikte uygulaması (MEB Maarif Modeli)',
        lang: 'tr',
        theme_color: '#7c3aed',
        background_color: '#fff7ed',
        display: 'standalone',
        orientation: 'any',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2,wav}'],
        // El yazısı okuma motoru (~6 MB) ilk kurulumda indirilmez; ilk diktede indirilip önbelleğe alınır
        globIgnores: ['ocr/**'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/ocr/'),
            handler: 'CacheFirst',
            options: { cacheName: 'okuyaz-ocr', expiration: { maxEntries: 10 } },
          },
        ],
        // Gemini API çağrıları asla önbelleğe alınmaz
        navigateFallbackDenylist: [/^\/api/],
      },
    }),
  ],
});
