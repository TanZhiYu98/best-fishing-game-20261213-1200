import test from 'node:test'
import assert from 'node:assert/strict'
import { createRandom } from '../game/src/core/seededRandom.js'
import { STEP } from '../game/src/core/fixedStepLoop.js'
import { BAITS } from '../game/src/data/tackleCatalog.js'
import { SPOTS } from '../game/src/data/fishingSpots.js'
import { bandFor, castDistance, castPower } from '../game/src/sim/castControl.js'
import { priceOf, weightOf, rollFish, speciesShares } from '../game/src/sim/fishRoll.js'
import { scheduleBite, stepBite, strikeResult } from '../game/src/sim/biteClock.js'

function casts(bait) {
  const rng = createRandom(8)
  return Array.from({length:10000}, ()=>castDistance(castPower(.625), {rod:'willow',bait}, rng))
}
const fixture = () => ({gear:{rod:'ash',bait:'worm'},spotId:'channel',clockMin:600,
  rng:createRandom(23),nextCatchId:1,favour:{channel:0}})

test('cast_clamped_to_rod_reach', () => assert.equal(Math.max(...casts('worm')),18))
test('spinner_extends_reach', () => assert.ok(casts('spinner').filter(x=>x>=20).length>=500))
test('band_for_distance', () => {
  assert.equal(bandFor(SPOTS.pilings,19.9),'near')
  assert.equal(bandFor(SPOTS.pilings,20),'far')
  assert.equal(bandFor(SPOTS.reedbed,35),'near')
})
test('shares_sum_to_one_and_follow_time', () => {
  const far = slot => speciesShares(SPOTS.pilings,'far',slot,BAITS.worm)
  assert.ok(Math.abs(Object.values(far('day')).reduce((a,b)=>a+b)-1)<1e-8)
  assert.ok(far('night').eel > 3*far('day').eel)
})
test('modal_species_by_spot', () => {
  const modal = spot => Object.entries(speciesShares(spot,'near','day',BAITS.worm)).sort((a,b)=>b[1]-a[1])[0][0]
  assert.equal(modal(SPOTS.reedbed),'perchlet')
  assert.equal(modal(SPOTS.pilings),'darter')
  assert.notEqual(modal(SPOTS.channel),'perchlet')
})
test('fish_identity_fixed_at_landing', () => {
  const s = fixture()
  assert.equal(rollFish(s,'near').catchId,1)
  assert.equal(rollFish(s,'far').catchId,2)
})
test('price_and_weight_formula', () => {
  assert.equal(priceOf('pike',78),Math.round(22 * (78/72.5)**1.3))
  assert.equal(weightOf('pike',78),3.8)
})
test('nibbles_precede_bite_and_window_matches_rod', () => {
  const s = fixture()
  for (let i=0;i<40;i++) {
    const b = scheduleBite(s)
    let n=0, steps=1
    while (b.phase==='waiting') n += stepBite(b,STEP)==='nibble'
    assert.ok(n<=2)
    assert.equal(strikeResult(b),'hooked')
    while (stepBite(b,STEP)!=='timeout') steps++
    assert.ok(Math.abs(steps*STEP-.85)<STEP)
    assert.equal(strikeResult(b),'late')
  }
})
test('early_strike_spooks', () => assert.equal(strikeResult(scheduleBite(fixture())),'early'))
