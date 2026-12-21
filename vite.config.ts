import { cpSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'legacy-assets',
      apply: 'build',
      writeBundle({ dir }) {
        if (dir)
          cpSync('src/assets', resolve(dir, 'src/assets'), { recursive: true })
      },
    },
  ],
  build: { cssMinify: false },
})
