import test from 'node:test'
import assert from 'node:assert/strict'
import { createSeason, endDay } from '../game/src/sim/seasonState.js'
import { settleCatch } from '../game/src/sim/creelLedger.js'
import { buyItem, upgradePreview } from '../game/src/sim/tackleShop.js'
import { priceOf } from '../game/src/sim/fishRoll.js'

function land(s, decision='keep', lengthCm=42) {
  s.mode='deciding'
  const catchId = s.nextCatchId++
  s.pendingFish={catchId,lengthCm,speciesId:'trout'}
  return settleCatch(s,catchId,decision)
}
function filled() {
  const s = createSeason(1)
  for (const cm of [44,43,32,41,42,51]) land(s,'keep',cm)
  return s
}
test('settle_twice_pays_once', () => {
  const s = createSeason(7)
  s.nextCatchId=3
  land(s)
  assert.deepEqual(settleCatch(s,3,'keep'),{ok:false,reason:'stale'})
  assert.equal(s.creel.length,1)
  endDay(s)
  endDay(s)
  assert.equal(s.marks,priceOf('trout',42))
  assert.equal(s.ledger.length,1)
})
test('release_adds_favour_capped', () => {
  const s = createSeason(2)
  for(let i=0;i<4;i++) land(s,'release')
  assert.equal(s.favour.reedbed,3)
  assert.equal(s.journal.trout.count,4)
})
test('creel_full_swap_releases_lowest_value', () => {
  const s = filled()
  assert.ok(land(s,'swap',55).ok)
  assert.deepEqual(s.creel.map(f=>f.lengthCm),[44,43,41,42,51,55])
  assert.equal(s.favour.reedbed,1)
})
test('keep_on_full_creel_leaves_decision_open', () => {
  const s = filled()
  assert.equal(land(s).reason,'creel_full')
  assert.equal(s.pendingFish.catchId,7)
  assert.equal(s.journal.trout.count,6)
})
test('buy_requires_marks_and_applies_gear', () => {
  const s = createSeason(2)
  s.marks=119
  assert.deepEqual(buyItem(s,'ash'),{ok:false,reason:'marks'})
  s.marks++
  assert.ok(buyItem(s,'ash').ok)
  assert.equal(s.gear.rod,'ash')
  assert.equal(s.marks,0)
})
test('consumable_bait_stock', () => {
  const s = createSeason(1)
  s.marks=20
  buyItem(s,'dough')
  assert.equal(s.baitStock.dough,5)
})
test('upgrade_preview_text', () => {
  const s = createSeason(3)
  s.marks=120
  buyItem(s,'ash')
  assert.equal(upgradePreview(s,'heron'),'Cast 26 → 34 m, strike window 0.85 → 0.95 s')
})
test('end_day_ledger_and_season_end', () => {
  const s = filled()
  s.day=7
  assert.equal(endDay(s).rows.length,6)
  assert.equal(s.mode,'seasonEnd')
  assert.equal(s.marks,s.seasonEarned)
})
