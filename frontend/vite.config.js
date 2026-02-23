// ============================================================
// vite.config.js - Vite build tool configuration
// ============================================================

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // This proxy is ONLY for local development
  // It forwards /api requests to your backend running on port 5000
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: 'dist' // Vercel will serve files from this folder
  }
})
