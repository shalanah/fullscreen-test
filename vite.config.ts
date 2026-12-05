import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the build works at a GitHub Pages subpath or a Cloudflare root
export default defineConfig({
  base: './',
  plugins: [react()],
});
