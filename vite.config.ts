/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';

// GitHub Pages serves the app from /german-a1-trainer/.
// `--mode android` builds for the Capacitor APK: relative paths, no service worker.
export default defineConfig(({ mode }) => ({
  base: mode === 'android' ? './' : '/german-a1-trainer/',
  plugins: [
    react(),
    tailwindcss(),
    // Installable app that works offline (speech recognition still needs internet)
    VitePWA({
      disable: mode === 'android',
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Wortweg · German A1',
        short_name: 'Wortweg',
        description: 'Learn German A1 with picture flashcards, pronunciation checks, games and Goethe A1 exam practice.',
        theme_color: '#0f1b2d',
        background_color: '#faf7f0',
        display: 'standalone',
        start_url: '/german-a1-trainer/',
        scope: '/german-a1-trainer/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    chunkSizeWarningLimit: 900,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
}));
