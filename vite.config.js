import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// three.js is loaded with a dynamic import in Hero.jsx, so it is code-split automatically.
export default defineConfig({ base: process.env.BASE_PATH || '/', plugins: [react()], build: { chunkSizeWarningLimit: 900 } });
