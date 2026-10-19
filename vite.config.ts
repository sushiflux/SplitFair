import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, normalizePath, type Plugin } from 'vite'

const VERSION_FILE = fileURLToPath(new URL('./version.txt', import.meta.url))
const VIRTUAL_ID = 'virtual:app-version'
const RESOLVED_ID = `\0${VIRTUAL_ID}`

// Provides the displayed app version as a virtual module:
// - dev server and local builds: "v<version.txt>-dev" (re-read when version.txt changes)
// - CI / Docker build: APP_VERSION, i.e. the git tag ("v2026.10.1-rc" or "v2026.10.1")
function appVersion(): Plugin {
  let serving = false
  const readVersionFile = () => {
    try {
      return readFileSync(VERSION_FILE, 'utf8').trim()
    } catch {
      return '0.0.0'
    }
  }

  return {
    name: 'app-version',
    configResolved(config) {
      serving = config.command === 'serve'
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined
      const fromTag = !serving ? process.env.APP_VERSION : undefined
      return `export default ${JSON.stringify(fromTag || `v${readVersionFile()}-dev`)}`
    },
    configureServer(server) {
      const watched = normalizePath(VERSION_FILE)
      server.watcher.add(watched)
      server.watcher.on('change', (file) => {
        if (normalizePath(file) !== watched) return
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), appVersion()],
})
