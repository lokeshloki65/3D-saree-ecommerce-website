import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Broad compatibility for BOTH old & new Android (Android 7+ WebView) and Apple iOS (iOS 13+ Safari)
    target: ['es2018', 'chrome70', 'safari13'],
    cssTarget: ['chrome70', 'safari13'],
    chunkSizeWarningLimit: 1200,
  },
  server: {
    port: 5175,
    strictPort: false,
  },
});
