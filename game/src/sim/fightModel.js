// Tension, exhaustion and line recovery for one hooked fish.
import { SPECIES, BEHAVIOURS } from '../data/fishSpecies.js'
import { LINES, REELS, RODS } from '../data/tackleCatalog.js'

const load = { run:1.6, thrash:1.3, tire:1 }
const gain = { run:.3, thrash:.5, tire:1 }
export const SNAP_SECONDS = .30
export const REEL_LOAD = .38

export function createFight(fish, gear, distance, rng) {
  const species = SPECIES[fish.speciesId]
  const size = (fish.lengthCm - species.min) / (species.max - species.min)
  const fight = {
    fish, rng, distance, sizeMul:.8+.4*size, species,
    behaviour:BEHAVIOURS[species.behaviour],
    strength:LINES[gear.line].strength, speed:REELS[gear.reel].speed,
    limit:RODS[gear.rod].maxCast + 12, stamina:1, tension:.35,
    overload:0, slack:0, t:0
  }
  // The hook set startles the fish into its first run.
  beginPhase(fight, 'run')
  return fight
}
function beginPhase(f, phase) {
  f.phase = phase
  f.phaseTime = 0
  f.cue = null
  if (phase === 'run') f.phaseTimer = f.rng.range(f.behaviour.low, f.behaviour.high)
  if (phase === 'thrash') f.phaseTimer = f.rng.range(.6,1.2)
  if (phase === 'tire') f.phaseTimer = f.rng.range(1.5,3) * (2-f.stamina)
}
function choosePhase(f) {
  const { run, thrash, tire } = f.behaviour
  return f.rng.pickWeighted({ run, thrash, tire:f.stamina < .25 ? tire*2 : tire })
}
export function stepFight(f, dt, reeling) {
  const { phase, species, stamina } = f
  const surge = phase === 'thrash' ? 1.25 * (1 + .35*Math.sin(12*Math.PI*f.phaseTime))
    : phase === 'tire' ? .3 : 1
  const force = species.pull * f.sizeMul * surge * (.35 + .65*stamina)
  const target = (force + (reeling ? REEL_LOAD*load[phase] : 0)) / f.strength
  f.tension += (target-f.tension) * -Math.expm1(-8*dt)
  f.overload = f.tension >= 1 ? f.overload + dt : Math.max(0, f.overload-dt/2)
  f.slack = f.tension < .15 ? f.slack+dt : 0
  const drift = phase === 'run' ? species.runSpeed * (.4+.6*stamina) : phase === 'thrash' ? .3 : 0
  f.distance += dt * (drift - (reeling ? f.speed*gain[phase] : 0))
  const tiring = f.tension >= .4 && f.tension <= .95
  f.stamina = Math.max(0, stamina - dt * (tiring ? 1.5 : .5) / species.staminaSec)
  f.t += dt
  f.phaseTime += dt
  f.phaseTimer -= dt
  if (f.overload >= SNAP_SECONDS-1e-9) return 'snapped'
  if (f.slack >= 1.6) return 'thrown'
  if (f.distance > f.limit) return 'spooled'
  if (f.distance <= 1.5) return 'landed'
  if (f.phaseTimer <= .4 && !f.cue) f.cue = choosePhase(f)
  if (f.phaseTimer <= 0) beginPhase(f, f.cue)
  return 'fighting'
}
