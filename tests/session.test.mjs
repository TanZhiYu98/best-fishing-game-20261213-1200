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
