import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleFights, simulateFight, base, strong } from './helpers/simulate.mjs'
import { reader, idle, masher } from './helpers/policies.mjs'
import { createRandom } from '../game/src/core/seededRandom.js'
import { SPECIES_ORDER } from '../game/src/data/fishSpecies.js'
import { STEP } from '../game/src/core/fixedStepLoop.js'
import { createFight, stepFight } from '../game/src/sim/fightModel.js'

test('idle_never_lands', () => {
  for (const id of SPECIES_ORDER) assert.equal(sampleFights(id,base,idle).rate,0)
})
test('masher_snaps_on_runs_for_carp', () => {
  assert.equal(simulateFight('carp',base,masher,4).result,'snapped')
  assert.ok(sampleFights('carp',base,masher).rate <= .35)
})
test('reader_lands_mid_fish', () => {
  for (const id of ['carp','pike','trout','eel']) assert.ok(sampleFights(id,base,reader).rate>=.7)
})
test('perchlet_forgiving', () => assert.ok(sampleFights('perchlet',base,masher).rate>=.8))
test('braid_and_brass_unlock_sturgeon', () => {
  assert.ok(sampleFights('sturgeon',base,reader).rate<=.35)
  assert.ok(sampleFights('sturgeon',strong,reader).rate>=.6)
})
test('cue_precedes_phase_change', () => {
  const f = createFight({speciesId:'carp',lengthCm:50}, base, 5, createRandom(4))
  while (!f.cue) stepFight(f,STEP,false)
  const {t,cue} = f
  while (f.cue) stepFight(f,STEP,false)
  assert.ok(f.t-t >= .35)
  assert.equal(f.phase,cue)
})
test('fight_is_deterministic', () => {
  const run = () => simulateFight('eel',base,reader,42)
  assert.deepEqual(run(),run())
})
