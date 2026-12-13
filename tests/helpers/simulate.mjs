// Seed ranges and fixtures for balance measurements.
import { createFight, stepFight } from '../../game/src/sim/fightModel.js'
import { SPECIES } from '../../game/src/data/fishSpecies.js'
import { createRandom } from '../../game/src/core/seededRandom.js'
import { STEP } from '../../game/src/core/fixedStepLoop.js'
import { createSeason, startDay, GOAL } from '../../game/src/sim/seasonState.js'
import { stepSession } from '../../game/src/sim/anglerSession.js'
import { SPOTS } from '../../game/src/data/fishingSpots.js'
import { BAITS, CATALOG, RODS } from '../../game/src/data/tackleCatalog.js'
import { speciesShares, priceOf, lengthAt } from '../../game/src/sim/fishRoll.js'
import { meanWait } from '../../game/src/sim/biteClock.js'
import { timeSlotAt } from '../../game/src/core/dayClock.js'
import { buyItem, slotFor } from '../../game/src/sim/tackleShop.js'
import { isFull, smallest } from '../../game/src/sim/creelLedger.js'
import { reach } from '../../game/src/sim/castControl.js'
import { reader } from './policies.mjs'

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

const estimates=new Map()
function expectedCatch(id,gear,metres) {
  const key=[id,gear.rod,gear.line,gear.reel,metres].join('/')
  if (!estimates.has(key)) {
    const fights=sampleFights(id,gear,reader,metres)
    const price=average(Array.from({length:200},(_,i)=>priceOf(id,lengthAt(id,(i+.5)/200))))
    estimates.set(key,{value:price*fights.rate,seconds:fights.duration})
  }
  return estimates.get(key)
}

// Compare the same short cast in each near band and the start of reachable far water.
export function bestCell(gear,spotId,slot,available=Object.keys(BAITS)) {
  const spot=SPOTS[spotId]
  let best={ev:-Infinity}
  for(const bait of available) {
    const lure=BAITS[bait]
    const limit=reach({...gear,bait})
    for (const band of limit>=spot.farStart?['near','far']:['near']) {
      const metres=band==='near'?2:spot.farStart
      let value=lure.pack?-lure.price/lure.pack:0
      let seconds=meanWait(spot,slot,lure)+3
      const shares=speciesShares(spot,band,slot,lure)
      for (const [id,p] of Object.entries(shares)) {
        const estimate=expectedCatch(id,gear,metres)
        value+=p*estimate.value
        seconds+=p*estimate.seconds
      }
      const ev=60*value/seconds
      if (ev>best.ev) best={ev,spotId,bait,metres,band}
    }
  }
  return best
}
function playDay(s) {
  let cell, lastSlot, visits=0
  const tick=(action,reelHeld=false,chargeHeld=false)=>stepSession(s,STEP,{presses:action?[action]:[],reelHeld,chargeHeld})
  while (!['ledger','seasonEnd'].includes(s.mode)) {
    if (++visits>40000) throw Error('Day stalled in '+s.mode)
    const slot=timeSlotAt(s.clockMin)
    switch(s.mode) {
      case 'chart': {
        const available=Object.keys(BAITS).filter(id=>s.owned.has(id)||s.baitStock[id]>0)
        cell=Object.keys(SPOTS).map(id=>bestCell(s.gear,id,slot,available)).sort((a,b)=>b.ev-a.ev)[0]
        lastSlot=slot
        tick({bait:cell.bait})
        tick({spot:cell.spotId})
        tick('confirm')
        break
      }
      case 'aiming':
        if (slot!==lastSlot || cell.bait!==s.gear.bait) tick('chart')
        else tick('strike',false,true)
        break
      case 'charging': {
        const target=cell.metres/(1-RODS[s.gear.rod].scatter)
        const wind=s.cast.charge<.62 && s.cast.power*reach(s.gear)<target
        tick(null,false,wind)
        break
      }
      case 'biteWindow': tick(reader.strike(s.bite)?'strike':null); break
      case 'fighting': tick(null,reader.reel(s.fight)); break
      case 'deciding': {
        const {speciesId,lengthCm}=s.pendingFish
        const improves=isFull(s) && priceOf(speciesId,lengthCm)>smallest(s).price
        tick(!isFull(s)?'keep':improves?'swap':'release')
        break
      }
      default: tick()
    }
  }
  return s.ledger.at(-1).total
}
export function simulateDay(seed,gear) {
  const s=createSeason(seed)
  s.mode='chart'
  Object.assign(s.gear,gear)
  if(gear===full) {
    s.owned.add('spinner')
    s.baitStock={dough:40,grub:40}
  }
  return playDay(s)
}
export function simulateSeason(seed,upgrade) {
  const s=createSeason(seed)
  s.mode='chart'
  while(true) {
    playDay(s)
    if(s.day===7) return s.seasonEarned>=GOAL
    if(upgrade) {
      for(const id of ['spinner','creel10','brass','braid','ash','heron']) {
        if(s.owned.has(id)) continue
        if(s.marks<CATALOG[slotFor(id)][id].price) break
        buyItem(s,id)
      }
    }
    startDay(s)
  }
}
