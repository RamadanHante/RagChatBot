import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Requests to /api are forwarded to the Express server,
    // so the frontend code can simply call "/api/..."
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
