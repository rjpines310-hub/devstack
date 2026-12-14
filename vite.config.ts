import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // ~190 inlined brand-logo SVG paths make the single bundle ~620 kB (≈220 kB gzipped).
  build: { chunkSizeWarningLimit: 800 },
});
