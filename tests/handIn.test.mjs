import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const read = path => readFileSync(path, 'utf8')
const original = '../kit/best-fishing-game-20261213-1200-kit/starter/vendor/makefun-game.ts'

test('vendor_matches_kit', { skip: !existsSync(original) }, () => {
  assert.deepEqual(readFileSync('vendor/makefun-game.ts'), readFileSync(original))
})

test('index_html_references_only_local_module', () => {
  const page = read('game/index.html')
  assert.doesNotMatch(page + read('main.ts'), /http/i)
  assert.deepEqual(page.match(/<script[^>]*>/g), ['<script type="module" src="./src/main.js">'])
})
