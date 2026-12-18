import { defineConfig } from 'vite';

// Tauri dev server: 1420-port, aniq port (Tauri devUrl shu portga qaraydi)
export default defineConfig({
  root: '.',
  clearScreen: false,
  server: { port: 1420, strictPort: true, host: '127.0.0.1' },
  build: {
    outDir: 'dist',
    target: 'es2022',
    chunkSizeWarningLimit: 1500,
  },
});
