// Advance one tick from cast to sale. Menus and open decisions stop lake time.
import { createSeason, clearCast, endDay, startDay, travelTo, waitUntilNextSlot } from './seasonState.js'
import { castPower, castDistance, bandFor } from './castControl.js'
import { scheduleBite, stepBite, strikeResult } from './biteClock.js'
import { rollFish } from './fishRoll.js'
import { createFight, stepFight } from './fightModel.js'
import { settleCatch } from './creelLedger.js'
import { buyItem, selectBait, spendBait } from './tackleShop.js'
import { SPOTS } from '../data/fishingSpots.js'
import { CLOSE } from '../core/dayClock.js'

const cancellable = new Set(['charging','flying','waiting','biteWindow'])
const losses = {
  snapped:'Line snapped', spooled:'It ran out the line', thrown:'It threw the hook',
  early:'Too soon, it spooked', timeout:'It stole the bait'
}
export function startFight(s) {
  s.fight = createFight(s.pendingFish, s.gear, s.cast.distance, s.rng)
  s.bite = null
  s.mode = 'fighting'
}
function escapeFish(s, why, events) {
  clearCast(s)
  s.dayStats.lost++
  s.mode = 'escaped'
  s.toast = { text:losses[why], t:1.2 }
  events.push(why)
}
function splash(s, type, events) {
  s.effects.push({ type, distance:s.cast.distance, t:0, seed:s.pendingFish.catchId })
  events.push(type)
}
function tickCast(s, dt, held, events) {
  if (s.mode==='charging') {
    if (held) {
      s.cast.charge += dt
      s.cast.power = castPower(s.cast.charge)
    } else {
      s.cast.distance = castDistance(s.cast.power, s.gear, s.rng)
      s.cast.bait = s.gear.bait
      s.mode = 'flying'
    }
  } else if (s.mode==='flying') {
    s.cast.flightT = Math.min(1, s.cast.flightT + dt/(.28+s.cast.distance*.012))
    if (s.cast.flightT===1) {
      s.pendingFish = rollFish(s, bandFor(SPOTS[s.spotId],s.cast.distance))
      s.bite = scheduleBite(s)
      s.dayStats.casts++
      spendBait(s)
      splash(s,'splash',events)
      s.mode = 'waiting'
    }
  } else {
    const move = stepBite(s.bite,dt)
    if (move==='timeout') return escapeFish(s,move,events)
    if (move==='bite') {
      s.dayStats.bites++
      s.mode = 'biteWindow'
    }
    if (move!=='none') splash(s,move,events)
  }
}
function reelFish(s, dt, held, events) {
  const f = s.fight
  const result = stepFight(f,dt,held)
  s.cast.distance = f.distance
  if (result==='landed') {
    s.mode = 'landing'
    s.landing = {t:0, fish:f.fish}
    s.fight = null
    splash(s,'splash',events)
  } else if (result!=='fighting') escapeFish(s,result,events)
  else if (held && (f.tick = (f.tick ?? 0) - dt) <= 0) {
    f.tick = .17 - .09 * Math.min(1, f.tension)
    events.push('tick')
  }
}
function closeIfDue(s, events) {
  if (s.clockMin >= CLOSE && !['fighting','landing','deciding','ledger','shop','seasonEnd'].includes(s.mode)) {
    endDay(s)
    events.push('coin')
  }
}
function handleMenu(s, action) {
  if (action?.bait && ['chart','aiming'].includes(s.mode)) selectBait(s,action.bait)
  if (s.mode==='chart') {
    if (action?.spot && Object.hasOwn(SPOTS,action.spot)) s.selected=action.spot
    if (action==='waitSlot') waitUntilNextSlot(s)
    if (action==='confirm') travelTo(s,s.selected)
    if (action==='chart') travelTo(s,s.spotId)
  } else if (s.mode==='aiming' && action==='chart') {
    s.selected=s.spotId
    s.mode='chart'
  } else if (s.mode==='ledger' || s.mode==='shop') {
    if (action?.buy) {
      s.mode='shop'
      if (!buyItem(s,action.buy).ok) s.toast={text:'Not enough marks',t:2}
    } else if (action==='confirm') {
      if (s.mode==='ledger') s.mode='shop'
      else startDay(s)
    }
  } else if (action==='confirm') {
    if (s.mode==='title') s.mode='chart'
    else if (s.mode==='seasonEnd') Object.assign(s,createSeason(s.seed+1))
  }
}
export function stepSession(s, dt, input={}) {
  const events = []
  const presses = input.presses ?? []
  if (s.journalOpen) {
    if (presses.some(a=>['pause','journal','confirm'].includes(a))) s.journalOpen=false
    return events
  }
  if (presses.includes('pause')) {
    s.paused=!s.paused
    return events
  }
  if (s.paused) return events
  if (presses.includes('journal') && ['chart','aiming'].includes(s.mode)) {
    s.journalOpen=true
    return events
  }
  if (presses.includes('cancel') && cancellable.has(s.mode)) {
    clearCast(s)
    s.mode='aiming'
    closeIfDue(s,events)
    return events
  }
  s.simTime += dt
  if (s.toast && (s.toast.t -= dt) <= 0) s.toast=null
  if (s.effects.length) s.effects=s.effects.filter(e=>(e.t+=dt)<.85)
  for (const action of presses) {
    if (s.mode==='deciding' && ['keep','swap','release','confirm'].includes(action)) {
      if (settleCatch(s,s.pendingFish.catchId, action==='confirm'?'keep':action).ok) {
        clearCast(s)
        s.mode='aiming'
      }
      break
    }
    if (action==='strike' && s.bite) {
      if (strikeResult(s.bite)==='hooked') startFight(s)
      else escapeFish(s,'early',events)
      break
    }
    if (action==='strike' && s.mode==='aiming') s.mode='charging'
    else handleMenu(s,action)
  }
  if (s.mode==='landing') {
    if ((s.landing.t+=dt)>=.7) s.mode='deciding'
  } else if (s.mode==='escaped') {
    if (!s.toast) s.mode='aiming'
  } else if (s.mode==='aiming' || s.mode==='fighting' || cancellable.has(s.mode)) {
    s.clockMin = Math.min(CLOSE, s.clockMin + dt*4.5)
    if (s.clockMin > CLOSE-1e-7) s.clockMin=CLOSE
    if (s.mode==='fighting') reelFish(s,dt,input.reelHeld,events)
    else if (cancellable.has(s.mode)) tickCast(s,dt,input.chargeHeld,events)
  }
  closeIfDue(s,events)
  return events
}
