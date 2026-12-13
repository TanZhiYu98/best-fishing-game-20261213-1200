// Season ownership and the boundary between the water and the evening sale.
import { createRandom } from '../core/seededRandom.js'
import { CLOSE, nextSlotStart } from '../core/dayClock.js'
import { SPECIES_ORDER } from '../data/fishSpecies.js'
import { SPOTS } from '../data/fishingSpots.js'
import { sellCreel } from './creelLedger.js'

/** @typedef {{catchId:number, speciesId:string, lengthCm:number}} PendingFish
 * @typedef {PendingFish & {price:number, weightKg:number}} Catch
 * @typedef {{charge:number,power:number,distance:number,flightT:number,bait?:string}} Cast
 * @typedef {{rod:string,reel:string,line:string,creel:string,bait:string}} Gear
 * @typedef {{seed:number, rng:ReturnType<typeof createRandom>, gear:Gear, day:number,
 * clockMin:number, simTime:number, spotId:string, mode:string, paused:boolean,
 * baitStock:Record<string,number>,owned:Set<string>,marks:number,seasonEarned:number,
 * creel:Catch[], nextCatchId:number, settled:Set<number>,pendingFish:PendingFish|null,
 * cast:Cast, bite:object|null, fight:object|null, landing:object|null, effects:object[],
 * journal:Record<string,{count:number,bestLen:number}>, favour:Record<string,number>,
 * dayStats:Record<string,number>, ledger:object[], toast:object|null}} SeasonState
 */
export const GOAL = 900
export const DAYS = 7

/** @returns {SeasonState} */
export function createSeason(seed) {
  const gear = { rod:'willow', reel:'tin', line:'cotton', creel:'creel6', bait:'worm' }
  const state = {
    seed, rng:createRandom(seed), gear, owned:new Set(Object.values(gear)),
    baitStock:{dough:0, grub:0}, day:0, simTime:0, spotId:'reedbed',
    favour:{reedbed:0, pilings:0, channel:0}, marks:0, seasonEarned:0, ledger:[],
    journal:Object.fromEntries(SPECIES_ORDER.map(id=>[id,{count:0,bestLen:0}])),
    settled:new Set(), nextCatchId:1, creel:[], paused:false, journalOpen:false
  }
  startDay(state)
  state.mode = 'title'
  return state
}
export function clearCast(s) {
  s.pendingFish = s.bite = s.fight = s.landing = null
  s.cast = { charge:0, power:0, distance:0, flightT:0 }
  s.effects = []
}
export function startDay(s) {
  clearCast(s)
  s.day++
  s.clockMin = 300
  s.dayStats = { casts:0, bites:0, landed:0, released:0, lost:0 }
  s.selected = s.spotId
  s.toast = null
  s.mode = 'chart'
}
export function endDay(s) {
  if (s.ledger.at(-1)?.day===s.day) return s.ledger.at(-1)
  clearCast(s)
  s.toast = null
  s.mode = s.day === DAYS ? 'seasonEnd' : 'ledger'
  return sellCreel(s)
}
export function travelTo(s, id) {
  if (!Object.hasOwn(SPOTS,id)) return
  if (id !== s.spotId) s.clockMin = Math.min(CLOSE,s.clockMin+40)
  s.selected = s.spotId = id
  s.mode = 'aiming'
}
export function waitUntilNextSlot(s) {
  s.clockMin = nextSlotStart(s.clockMin)
}
