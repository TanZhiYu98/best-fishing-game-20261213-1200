import test from 'node:test'
import assert from 'node:assert/strict'
import { SPECIES } from '../game/src/data/fishSpecies.js'
import { TIMES } from '../game/src/data/timesOfDay.js'
import { SPOTS } from '../game/src/data/fishingSpots.js'
import { RODS, REELS, LINES, CREELS } from '../game/src/data/tackleCatalog.js'

test('data_tables_complete', () => {
  assert.equal(Object.keys(SPECIES).length, 7)
  assert.equal(Object.keys(TIMES).length, 4)
  for (const light of Object.values(TIMES)) {
    for (const id in SPECIES) assert.ok(light.activity[id] > 0)
  }
  for (const spot of Object.values(SPOTS)) {
    for (const id in {...spot.near,...spot.far}) assert.ok(SPECIES[id])
  }
  assert.deepEqual(Object.values(RODS).map(r=>[r.price,r.maxCast]), [[0,18],[120,26],[320,34]])
  assert.deepEqual([REELS.brass.price,LINES.braid.price,CREELS.creel10.price],[110,90,60])
})
