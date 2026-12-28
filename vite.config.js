import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// caminho relativo para funcionar no GitHub Pages
export default defineConfig({ base: './', plugins: [react()] });
