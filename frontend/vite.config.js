import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico'],
      manifest: {
        name: 'NoteApp',
        short_name: 'NoteApp',
        description: 'Ứng dụng quản lý ghi chú',
        theme_color: '#4f46e5',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/pwa-192.svg', sizes: '192x192', type: 'image/svg+xml', purpose: 'any maskable' },
          { src: '/pwa-192.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api/, /^\/storage/, /^\/broadcasting/],
        runtimeCaching: [
          {
            urlPattern: ({ url, request }) => request.method === 'GET' && (url.pathname.startsWith('/api/notes') || url.pathname.startsWith('/api/labels') || url.pathname.startsWith('/api/shared-with-me')),
            handler: 'NetworkFirst',
            options: { cacheName: 'api-cache', networkTimeoutSeconds: 4, expiration: { maxEntries: 50 } },
          },
          {
            // Queue write operations when offline; replay when back online
            urlPattern: ({ url, request }) =>
              url.pathname.startsWith('/api/notes') &&
              ['POST', 'PATCH', 'DELETE'].includes(request.method),
            handler: 'NetworkOnly',
            method: 'POST',
            options: {
              backgroundSync: {
                name: 'notes-queue',
                options: { maxRetentionTime: 24 * 60 }, // minutes (24h)
              },
            },
          },
          {
            urlPattern: ({ url, request }) =>
              url.pathname.startsWith('/api/notes') && request.method === 'PATCH',
            handler: 'NetworkOnly',
            method: 'PATCH',
            options: {
              backgroundSync: {
                name: 'notes-queue',
                options: { maxRetentionTime: 24 * 60 },
              },
            },
          },
          {
            urlPattern: ({ url, request }) =>
              url.pathname.startsWith('/api/notes') && request.method === 'DELETE',
            handler: 'NetworkOnly',
            method: 'DELETE',
            options: {
              backgroundSync: {
                name: 'notes-queue',
                options: { maxRetentionTime: 24 * 60 },
              },
            },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/storage/'),
            handler: 'CacheFirst',
            options: { cacheName: 'storage-cache', expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 30 } },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5173,
  },
});
