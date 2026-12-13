import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // build into public folder
    outDir: "../server/public",
    // delete old build
    emptyOutDir: true,
  }
})
