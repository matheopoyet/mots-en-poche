import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png'],
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg,woff2}', 'sons/*.mp3'] },
      manifest: {
        name: 'Mots en poche',
        short_name: 'Mots',
        description: "Apprendre l'anglais : niveaux, flashcards et cours, hors ligne.",
        lang: 'fr',
        display: 'standalone',
        start_url: './',
        scope: './',
        background_color: '#f6f5fb',
        theme_color: '#4b3fd1',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
