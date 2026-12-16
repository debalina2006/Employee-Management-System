
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/Employee-Management-System/',
  devtools: {
    apply: 'serve',
  },
  plugins: [react()],
})
