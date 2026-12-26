import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({ plugins: [react(), tailwindcss()], server: { port: 4190, strictPort: true }, preview: { port: 4190, strictPort: true } });
