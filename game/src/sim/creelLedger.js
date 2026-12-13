// Each catch ID can change the journal and basket exactly once.
import { priceOf, weightOf } from './fishRoll.js'
import { CREELS } from '../data/tackleCatalog.js'
import { recordLanding } from './speciesJournal.js'

export function isFull(s) {
  return s.creel.length >= CREELS[s.gear.creel].capacity
}
export function smallest(s) {
  return s.creel.reduce((a,b) => a.price <= b.price ? a : b)
}
export function settleCatch(s, catchId, decision) {
  const fish = s.pendingFish
  if (!fish || s.mode !== 'deciding' || fish.catchId !== catchId || s.settled.has(catchId)) {
    return { ok:false, reason:'stale' }
  }
  if (decision === 'keep' && isFull(s)) return { ok:false, reason:'creel_full' }
  if (!['keep','release','swap'].includes(decision) || (decision==='swap' && !isFull(s))) {
    return { ok:false, reason:'decision' }
  }
  if (decision==='swap') s.creel.splice(s.creel.indexOf(smallest(s)), 1)
  if (decision!=='keep') {
    s.favour[s.spotId] = Math.min(3, s.favour[s.spotId]+1)
    s.dayStats.released++
  }
  if (decision!=='release') {
    const { speciesId:id, lengthCm:cm } = fish
    s.creel.push({ ...fish, price:priceOf(id,cm), weightKg:weightOf(id,cm) })
  }
  const { newBest } = recordLanding(s, fish)
  s.dayStats.landed++
  s.pendingFish = null
  s.settled.add(catchId)
  return { ok:true, newBest }
}
export function creelValue(s) {
  return s.creel.reduce((sum, fish) => sum + fish.price, 0)
}
export function sellCreel(s) {
  const total = creelValue(s)
  const entry = { day:s.day, rows:s.creel.splice(0), total, stats:{...s.dayStats} }
  s.marks += total
  s.seasonEarned += total
  s.ledger.push(entry)
  return entry
}
