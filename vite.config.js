import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages project-site URL:
// https://<github-username>.github.io/Benthic-Intel-Web-Sem-Project/
export default defineConfig({
  plugins: [react()],
  base: '/Benthic-Intel-Web-Sem-Project-/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
  },
});
