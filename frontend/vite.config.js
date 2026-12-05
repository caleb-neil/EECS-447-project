import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Calls to /api go to the Express backend (backend/, `npm run dev`).
    proxy: {
      '/api': 'http://localhost:3001',
    },
    // Lets the app import ../shared (schema values and validation used by
    // both the frontend and the backend).
    fs: {
      allow: ['..'],
    },
  },
})
