import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.PAGES_BASE || './',
  // The portal uses hash routes. Missing Zarr metadata must return 404 instead of HTML.
  appType: 'mpa',
  plugins: [react(), tailwind()],
  server: { host: '127.0.0.1' },
});
