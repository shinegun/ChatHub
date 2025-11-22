import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      // Suppress Fast Refresh warnings for context files that export both hooks and components
      fastRefresh: true,
    }),
  ],
})
