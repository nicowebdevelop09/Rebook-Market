import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Usa '/' per il web (Firebase Hosting); usa './' solo se compili per Capacitor
  base: process.env.CAPACITOR ? './' : '/',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
