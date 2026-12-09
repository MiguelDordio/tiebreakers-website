import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        portuguese: fileURLToPath(new URL('./index.html', import.meta.url)),
        english: fileURLToPath(new URL('./en/index.html', import.meta.url)),
      },
    },
  },
});
