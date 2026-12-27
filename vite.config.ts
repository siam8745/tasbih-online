import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

function previewHardeningPlugin(): Plugin {
  return {
    name: 'preview-hardening',
    transformIndexHtml(html) {
      // Avoid CORS-mode module/stylesheet failures inside mobile WebView preview proxies
      return html.replace(/\s+crossorigin(?:="[^"]*")?/g, '')
    },
    configurePreviewServer(server) {
      const distDir = path.resolve(process.cwd(), 'dist')
      server.middlewares.use((req, res, next) => {
        const clean = (req.url || '').split('?')[0]
        if (clean.startsWith('/assets/')) {
          const target = path.join(distDir, clean)
          if (!fs.existsSync(target)) {
            res.statusCode = 404
            res.setHeader('Content-Type', 'text/plain')
            res.end('Asset not found')
            return
          }
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), previewHardeningPlugin()],
  build: {
    target: 'es2020',
  },
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    allowedHosts: true,
    cors: true,
  },
  preview: {
    host: true,
    port: 4173,
    strictPort: true,
    allowedHosts: true,
    cors: true,
  },
})
