import { cpSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  server: {
    proxy: {
      '^/steamgriddb-api/(search/autocomplete/[^/?]+|grids/game/[1-9][0-9]*)([?]|$)':
        {
          target: 'https://www.steamgriddb.com',
          changeOrigin: true,
          rewrite: (path) => path.replace('/steamgriddb-api', '/api/v2'),
          proxyTimeout: 10000,
        },
    },
  },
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
