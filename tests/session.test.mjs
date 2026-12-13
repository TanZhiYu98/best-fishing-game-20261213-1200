import test from 'node:test'
import assert from 'node:assert/strict'
import { STEP } from '../game/src/core/fixedStepLoop.js'
import { createSeason } from '../game/src/sim/seasonState.js'
import { settleCatch } from '../game/src/sim/creelLedger.js'
import { stepSession } from '../game/src/sim/anglerSession.js'
import { reader } from './helpers/policies.mjs'
import { describeState } from '../game/src/debug/describeState.js'

function tick(s, action, held=false) {
  stepSession(s,STEP,{presses:action?[action]:[],chargeHeld:held,reelHeld:s.fight && reader.reel(s.fight)})
}
function until(s,mode) {
  for(let i=0;i<12000 && s.mode!==mode;i++) tick(s)
  assert.equal(s.mode,mode)
}
function cast(mode='biteWindow') {
  const s=createSeason(7)
  tick(s,'confirm')
  tick(s,'confirm')
  tick(s,'strike',true)
  for(let i=1;i<36;i++) tick(s,null,true)
  until(s,mode)
  return s
}
test('full_cast_to_keep', () => {
  const s=cast()
  tick(s,'strike')
  until(s,'deciding')
  tick(s,'keep')
  assert.equal(s.mode,'aiming')
  assert.equal(s.dayStats.landed,1)
  assert.equal(s.creel.length,1)
})
test('cancel_cast_clears_pending_fish', () => {
  for(const mode of ['charging','flying','waiting','biteWindow']) {
    const s=cast(mode)
    const id=s.pendingFish?.catchId, time=s.clockMin
    tick(s,'cancel')
    assert.equal(s.mode,'aiming')
    assert.equal(s.clockMin,time)
    assert.equal(s.pendingFish,null)
    assert.equal(s.cast.distance,0)
    assert.equal(s.bite,null)
    assert.equal(settleCatch(s,id,'keep').reason,'stale')
    assert.equal(s.dayStats.casts,Number(Boolean(id)))
  }
})
test('pause_freezes_bite_window', () => {
  const s=cast()
  for (const action of ['pause','strike']) {
    if (action==='strike') tick(s,'strike')
    const before=JSON.stringify(s)
    tick(s,'pause')
    for(let i=0;i<600;i++) tick(s)
    tick(s,'pause')
    assert.equal(JSON.stringify(s),before)
  }
})
test('fish_identity_hook_to_reward', () => {
  const s=cast()
  const original={...s.pendingFish}
  tick(s,'strike')
  assert.deepEqual(s.fight.fish,original)
  until(s,'landing')
  assert.deepEqual(s.landing.fish,original)
  until(s,'deciding')
  tick(s,'keep')
  const {price,weightKg,...fish}=s.creel[0]
  assert.deepEqual(fish,original)
})
test('day_end_waits_for_open_decision', () => {
  const s=cast()
  tick(s,'strike')
  s.clockMin=1379
  until(s,'deciding')
  assert.equal(s.ledger.length,0)
  tick(s,'keep')
  assert.equal(s.mode,'ledger')
  assert.equal(s.marks,s.ledger[0].rows[0].price)
  assert.equal(s.creel.length,0)
})
test('seeded_replay_equal', () => {
  function replay(seed) {
    const s=createSeason(seed)
    for(let i=0;i<6000;i++) {
      const t=i%400
      tick(s,i<2?'confirm':t===3?'strike':t===380?'cancel':null,t>=3 && t<32)
    }
    return JSON.stringify(describeState(s))
  }
  assert.equal(replay(7),replay(7))
  assert.notEqual(replay(7),replay(8))
})
test('clock_rate', () => {
  const s=createSeason(1)
  tick(s,'confirm')
  tick(s,'confirm')
  for(let i=1;i<14400;i++) tick(s)
  assert.equal(s.clockMin,1380)
  assert.equal(s.mode,'ledger')
})
test('bait is charged on splashdown and the last pack falls back to worms', () => {
  const s=createSeason(91)
  s.baitStock.dough=1
  tick(s,'confirm')
  tick(s,{bait:'dough'})
  tick(s,'confirm')
  for (const mode of ['charging','flying','waiting']) {
    tick(s,'strike',true)
    until(s,mode)
    if (mode==='waiting') {
      assert.equal(s.cast.bait,'dough')
      assert.equal(s.gear.bait,'worm')
      assert.equal(s.baitStock.dough,0)
    }
    tick(s,'cancel')
    assert.equal(s.baitStock.dough,mode==='waiting'?0:1)
  }
})
test('journal freezes active time and movement between banks costs forty minutes', () => {
  const s=createSeason(8)
  tick(s,'confirm')
  tick(s,{spot:'pilings'})
  tick(s,'confirm')
  assert.ok(Math.abs(s.clockMin-340.075)<1e-8)
  const start=s.simTime
  tick(s,'journal')
  for (let i=0;i<300;i++) tick(s,'strike')
  assert.ok(s.journalOpen)
  assert.equal(s.simTime,start)
  tick(s,'journal')
  assert.equal(s.mode,'aiming')
})
test('timeouts and premature strikes clear the fish and never pay', () => {
  for (const mode of ['waiting','biteWindow']) {
    const s=cast(mode)
    if (mode==='waiting') tick(s,'strike')
    until(s,'escaped')
    assert.equal(s.pendingFish,null)
    assert.equal(s.dayStats.lost,1)
    until(s,'aiming')
    assert.equal(s.creel.length,0)
  }
})
test('a seven-day season can be finished and replayed from the keyboard', () => {
  const s=createSeason(3)
  tick(s,'confirm')
  for (let day=1;day<=7;day++) {
    assert.equal(s.day,day)
    for (let slot=0;slot<4;slot++) tick(s,'waitSlot')
    assert.equal(s.ledger.length,day)
    if (day===7) break
    assert.equal(s.mode,'ledger')
    tick(s,'confirm')
    assert.equal(s.mode,'shop')
    tick(s,'confirm')
  }
  assert.equal(s.mode,'seasonEnd')
  tick(s,'confirm')
  assert.equal(s.mode,'title')
  assert.equal(s.ledger.length,0)
  assert.equal(s.day,1)
})
