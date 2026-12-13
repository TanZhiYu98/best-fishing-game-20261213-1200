// Seed ranges and fixtures for balance measurements.
import { createFight, stepFight } from '../../game/src/sim/fightModel.js'
import { SPECIES } from '../../game/src/data/fishSpecies.js'
import { createRandom } from '../../game/src/core/seededRandom.js'
import { STEP } from '../../game/src/core/fixedStepLoop.js'

export const base = {rod:'willow',line:'cotton',reel:'tin',creel:'creel6',bait:'worm'}
export const strong = {...base,line:'braid',reel:'brass'}
export const full = {...strong,rod:'heron',creel:'creel10'}
export const average = values => values.reduce((a,b)=>a+b,0)/values.length

// Standard short-line drills, with half a Willow spool out for the deep fish.
function drillDistance(id) {
  return id === 'sturgeon' ? 9 : 5
}
export function simulateFight(speciesId, gear, policy, seed, lengthCm=SPECIES[speciesId].meanLen, distance=drillDistance(speciesId)) {
  const f = createFight({speciesId,lengthCm,catchId:1},gear,distance,createRandom(seed))
  let result = 'fighting'
  while (result==='fighting' && f.t<240) result = stepFight(f,STEP,policy.reel(f))
  return { result, seconds:f.t }
}
export function sampleFights(id, gear, policy, distance=drillDistance(id)) {
  const runs = Array.from({length:400}, (_,i)=>simulateFight(id,gear,policy,i+1,undefined,distance))
  const wins = runs.filter(x=>x.result==='landed')
  return { rate:wins.length/runs.length, seconds:average(wins.map(x=>x.seconds)),
    duration:average(runs.map(x=>x.seconds)) }
}
