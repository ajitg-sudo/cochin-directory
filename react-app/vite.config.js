import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/cochin-directory/',
  plugins: [react()],
  server: {
    watch: {
      ignored: ['**/public/**'],
    },
    proxy: {
      '/api-proxy': {
        target: 'https://artiststation.co.in/navig8-coimbatore-api',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api-proxy/, ''),
      },
    },
  },
});
