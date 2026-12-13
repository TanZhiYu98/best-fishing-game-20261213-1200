// Assemble the playable tree and its canonical make.fun dossier.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts'

const limits: DossierCaps = {
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  text_max_bytes: 160 * 1024
}

const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output'
mkdirSync(join(output, 'screenshots'), { recursive: true })
for (const folder of ['game', 'screenshots']) {
  const source = new URL('./' + folder + '/', import.meta.url)
  if (folder === 'game' || existsSync(source)) {
    cpSync(source, join(output, folder), { recursive: true })
  }
}
try {
  const bytes = buildDossier(output, limits)
  writeFileSync(join(output, 'dossier.json'), bytes)
} catch (error) {
  if (!(error instanceof DossierError)) throw error
  console.error('main.ts: no dossier.json written: ' + error.message)
  process.exitCode = 1
}
