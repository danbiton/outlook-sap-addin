import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import fs from 'fs'
import path from 'path'

function getHttpsConfig() {
  const keyPath  = path.resolve(__dirname, 'localhost+1-key.pem')
  const certPath = path.resolve(__dirname, 'localhost+1.pem')
  if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    return { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) }
  }
  return true // fallback to self-signed if certs not yet generated
}

export default defineConfig({
  plugins: [
    vue(),
    vuetify({ autoImport: true }),
  ],
  server: {
    https: getHttpsConfig(),
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
  },
})
