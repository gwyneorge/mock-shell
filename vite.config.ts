import { defineConfig } from 'vite-plus'
import type { ViteUserConfig } from 'vite-plus'
import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'

const config: ViteUserConfig = {
  plugins: [vue()],
  build: {
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      name: 'TerminusShell',
      fileName: (format) => (format === 'es' ? 'mock-shell.js' : 'mock-shell.cjs'),
      cssFileName: 'mock-shell',
      formats: ['es', 'cjs'],
    },
    rollupOptions: {
      external: ['vue'],
      output: {
        globals: {
          vue: 'Vue',
        },
      },
    },
  },
}

export default defineConfig(config)
