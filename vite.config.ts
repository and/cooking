import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Served from https://and.github.io/cooking/
export default defineConfig({
  base: '/cooking/',
  plugins: [react()],
})
