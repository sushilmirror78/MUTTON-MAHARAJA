import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { resolve } from 'node:path';
export default defineConfig({
  plugins: [react(), tailwind()],
  build: { rollupOptions: { input: { main: resolve(process.cwd(), 'index.html'), checkout: resolve(process.cwd(), 'checkout.html') } } }
});
