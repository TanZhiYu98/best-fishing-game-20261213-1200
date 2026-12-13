// Nibble, dunk and strike deadlines measured in active seconds.
import { timeSlotAt } from '../core/dayClock.js'
import { SPOTS } from '../data/fishingSpots.js'
import { TIMES } from '../data/timesOfDay.js'
import { BAITS, RODS } from '../data/tackleCatalog.js'

export function meanWait(spot, slot, bait) {
  return spot.baseWait * TIMES[slot].waitMul / bait.biteMul(slot)
}
export function rollWait(mean, rng) {
  return Math.min(3 * mean, Math.max(1.5, -mean * Math.log1p(-rng.next())))
}
export function scheduleBite(state, rng=state.rng) {
  const { spotId, clockMin, gear } = state
  const wait = rollWait(meanWait(SPOTS[spotId], timeSlotAt(clockMin), BAITS[gear.bait]), rng)
  const nibbles = []
  for (let i=rng.int(0,2); i>0; i--) {
    const before = i * rng.range(.7,1.3)
    if (wait - before > .8) nibbles.push(before)
  }
  return { phase:'waiting', remaining:wait, window:RODS[gear.rod].biteWindow, nibbles, dip:0 }
}
export function stepBite(bite, dt) {
  bite.dip = Math.max(0, bite.dip - dt)
  bite.remaining -= dt
  if (bite.remaining < 1e-9) {
    if (bite.phase === 'waiting') {
      bite.remaining = bite.window
      return bite.phase = 'bite'
    }
    return bite.phase = 'timeout'
  }
  if (bite.phase === 'waiting' && bite.remaining <= bite.nibbles[0]) {
    bite.nibbles.shift()
    bite.dip = .25
    return 'nibble'
  }
  return 'none'
}
export function strikeResult(bite) {
  if (bite.phase === 'waiting') return 'early'
  return bite.phase === 'bite' ? 'hooked' : 'late'
}
