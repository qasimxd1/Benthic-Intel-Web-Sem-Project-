import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' makes asset paths relative, so the build works on GitHub Pages
// project sites (https://<user>.github.io/<repo>/) and on custom domains.
export default defineConfig({
  plugins: [react()],
  base: '/Benthic-Intel-Web-Sem-Project-',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
