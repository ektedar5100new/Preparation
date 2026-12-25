import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// `vite build --mode artifact` makes the claude.ai build: account storage there replaces Firebase.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), tailwindcss()],
  define: { __ARTIFACT__: JSON.stringify(mode === 'artifact') },
  worker: { format: 'es' },
  build: { outDir: mode === 'artifact' ? 'dist-artifact' : 'dist', chunkSizeWarningLimit: 900 },
}))
