import test from 'node:test'
import assert from 'node:assert/strict'
import { createSeason } from '../game/src/sim/seasonState.js'
import { describeState } from '../game/src/debug/describeState.js'

test('text snapshot is a portable description of the lake', () => {
  const state=describeState(createSeason(7))
  assert.deepEqual(JSON.parse(JSON.stringify(state)),state)
  for(const key of 'mode paused day clock slot spot gear baitStock marks seasonEarned creel pendingFish bite fight dayStats favour journalCount simTime'.split(' ')) {
    assert.ok(Object.hasOwn(state,key),key)
  }
})
