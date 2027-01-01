import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/katex')) return 'vendor-katex';
          if (id.includes('node_modules/react')) return 'vendor-react';
          if (id.includes('kho-de/toan-thpt')) return 'kho-de-thpt';
          if (id.includes('kho-de/toan-tsa-hust')) return 'kho-de-tsa';
        },
      },
    },
  },
});
