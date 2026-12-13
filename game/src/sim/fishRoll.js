// Forecast and cast use the same distribution. A landed float reserves one fish.
import { SPECIES } from '../data/fishSpecies.js'
import { SPOTS } from '../data/fishingSpots.js'
import { BAITS } from '../data/tackleCatalog.js'
import { TIMES } from '../data/timesOfDay.js'
import { timeSlotAt } from '../core/dayClock.js'

const rare = new Set(['pike', 'trout', 'eel', 'sturgeon'])

export function speciesShares(spot, band, slot, bait, favour=0) {
  const table = {}
  let sum = 0
  for (const [id, abundance] of Object.entries(spot[band])) {
    const feeding = TIMES[slot].activity[id] * (bait.weights[id] ?? 1)
    table[id] = abundance * feeding * (rare.has(id) ? 1 + favour * .15 : 1)
    sum += table[id]
  }
  for (const id in table) table[id] /= sum
  return table
}

export function chooseSpecies(shares, rng) {
  return rng.pickWeighted(shares)
}

export function lengthAt(id, fraction) {
  const { min, max } = SPECIES[id]
  return Math.round(min + (max - min) * fraction ** 1.6)
}

export function rollFish(state, band) {
  const { rng, spotId, gear, clockMin, favour } = state
  const shares = speciesShares(SPOTS[spotId], band, timeSlotAt(clockMin), BAITS[gear.bait], favour[spotId])
  const speciesId = chooseSpecies(shares, rng)
  return { catchId:state.nextCatchId++, speciesId, lengthCm:lengthAt(speciesId, rng.next()) }
}

export function priceOf(id, cm) {
  const { meanLen, basePrice } = SPECIES[id]
  return Math.round(basePrice * (cm / meanLen) ** 1.3)
}

export function weightOf(id, cm) {
  return Math.round(10 * SPECIES[id].weightK * (cm / 100) ** 3) / 10
}
