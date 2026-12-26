import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5173, strictPort: true, open: '/app.html' },
  build: {
    rollupOptions: {
      input: fileURLToPath(new URL('./app.html', import.meta.url))
    }
  }
});
