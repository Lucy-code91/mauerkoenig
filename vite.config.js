import { defineConfig } from 'vite'

// Läuft unter dem Unterpfad /mauerkoenig/ (lokal und auf GitHub Pages)
export default defineConfig({
  base: '/mauerkoenig/',
  server: { host: '127.0.0.1', port: 5177, strictPort: true, allowedHosts: ['.ts.net'] },
})
