import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';

const proxy = (target: string) => ({ '/api/v1': { target, changeOrigin: true } });
export default defineConfig({
  plugins: [react(), tailwind()],
  server: { proxy: proxy('http://127.0.0.1:3000') },
  preview: { proxy: proxy(process.env.JL_WEB_E2E_API_ORIGIN ?? 'http://127.0.0.1:3000') },
});
