import { copyFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const src = resolve(root, 'src/assets/logo.jpeg')
const dest = resolve(root, 'public/br-company-logo.jpeg')

if (!existsSync(src)) {
  console.warn('[sync-splash-logo] Missing src/assets/logo.jpeg — splash will 404 until it exists.')
  process.exit(0)
}
copyFileSync(src, dest)
