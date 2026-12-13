import { test } from 'node:test'
import { readdirSync } from 'node:fs'
import assert from 'node:assert/strict'

test('render modules can load without browser globals', async () => {
  const dir=new URL('../game/src/render/',import.meta.url)
  for(const name of readdirSync(dir)) {
    const module=await import(new URL(name,dir))
    assert.ok(Object.keys(module).length,name)
  }
})
