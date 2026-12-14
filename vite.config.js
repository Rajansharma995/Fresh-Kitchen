import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // During `npm run dev`, send /api requests to the local Express server
    proxy: { '/api': 'http://localhost:5050' },
  },
  test: {
    environment: 'node',
  },
})
