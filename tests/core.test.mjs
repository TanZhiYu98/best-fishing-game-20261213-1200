import test from 'node:test'
import assert from 'node:assert/strict'
import { createRandom } from '../game/src/core/seededRandom.js'
import { formatClock, timeSlotAt } from '../game/src/core/dayClock.js'
import { readdirSync, readFileSync, existsSync } from 'node:fs'

test('random_is_seeded', () => {
  const series = seed => Array.from({length:100}, createRandom(seed).next)
  assert.deepEqual(series(7), series(7))
  assert.notDeepEqual(series(8), series(7))
  assert.ok(series(7).every(x => x >= 0 && x < 1))
})
test('pick_weighted_respects_weights', () => {
  const rng = createRandom(500)
  let count = 0
  for (let i=0; i<10000; i++) count += rng.pickWeighted({a:3,b:1}) === 'a'
  assert.ok(count >= 7200 && count <= 7800)
})
test('time_slots_boundaries', () => {
  assert.deepEqual([479,480,960,1140].map(timeSlotAt), ['dawn','day','dusk','night'])
  assert.equal(formatClock(1060), '17:40')
})
test('sim_has_no_wall_clock', () => {
  for (const dir of ['core','data','sim','shots']) {
    const root = 'game/src/' + dir + '/'
    if (existsSync(root)) for (const name of readdirSync(root)) {
      assert.doesNotMatch(readFileSync(root+name,'utf8'), /Math\.random|Date\.now|performance\.now|new Date/)
    }
  }
})
