// Oscillating cast power and the reachable water for this rig.
import { RODS, BAITS } from '../data/tackleCatalog.js'

export function castPower(seconds) {
  return Math.sin(Math.PI * .8 * seconds) ** 2
}
export function reach(gear) {
  return RODS[gear.rod].maxCast * BAITS[gear.bait].castMul
}
export function castDistance(power, gear, rng) {
  const limit = reach(gear)
  const offset = rng.range(-1, 1) * RODS[gear.rod].scatter
  return Math.max(2, Math.min(limit, limit * power * (1 + offset)))
}
export function bandFor(spot, metres) {
  return metres >= spot.farStart ? 'far' : 'near'
}
