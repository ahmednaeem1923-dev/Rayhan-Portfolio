import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build`        -> normal build in dist/ (what Vercel deploys)
// `npm run build:single` -> one self-contained HTML file in dist-single/
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'singlefile' ? [viteSingleFile()] : [])],
  build:
    mode === 'singlefile'
      ? { outDir: 'dist-single', assetsInlineLimit: 100_000_000 }
      : {
          chunkSizeWarningLimit: 1600,
          rollupOptions: {
            output: {
              manualChunks(id) {
                if (id.includes('node_modules/three')) return 'three'
                if (id.includes('node_modules/@react-three')) return 'r3f'
              },
            },
          },
        },
}))
