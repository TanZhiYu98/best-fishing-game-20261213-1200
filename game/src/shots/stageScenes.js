// Rehearse the third day with the game's real prices, sales, gear and fight.
import { createSeason, startDay, endDay, clearCast } from '../sim/seasonState.js'
import { startFight, stepSession } from '../sim/anglerSession.js'
import { settleCatch } from '../sim/creelLedger.js'
import { buyItem } from '../sim/tackleShop.js'
import { rollFish } from '../sim/fishRoll.js'
import { STEP } from '../core/fixedStepLoop.js'

function record(s,speciesId,lengthCm,decision='keep',fish={catchId:s.nextCatchId++}) {
  s.pendingFish={...fish,speciesId,lengthCm}
  s.mode='deciding'
  if(!settleCatch(s,fish.catchId,decision).ok) throw Error('Scene catch rejected')
}
function openingSales(s) {
  for(const catches of [[81,85,87,79,93],[77,83,72,95,80]]) {
    for (const cm of catches) record(s,'pike',cm)
    record(s,s.day===1?'carp':'trout',s.day===1?65:52)
    s.dayStats.casts=s.dayStats.bites=6
    endDay(s)
    for(const item of s.day===1?['ash']:['braid','spinner']) {
      if(!buyItem(s,item).ok) throw Error('Scene gear unavailable')
    }
    startDay(s)
  }
  s.selected=s.spotId='channel'
}
function afternoon(s) {
  // Seven scripted landings, two misses and four cancelled casts (one on a dunk).
  const log=[
    ['carp',52],['perchlet',17,'release'],null,'miss',['darter',24],
    null,['trout',41],['darter',20,'release'],'cancelBite','miss',
    ['darter',27],null,['trout',31,'release']
  ]
  for(const entry of log) {
    const fish=rollFish(s,'near')
    s.dayStats.casts++
    if (entry) s.dayStats.bites++
    if (Array.isArray(entry)) record(s,entry[0],entry[1],entry[2],fish)
    if (entry==='miss') s.dayStats.lost++
  }
}
function reel(s) {
  const f=s.fight
  const wind=f && (f.phase==='tire'||f.cue==='tire') && f.tension<.8
  stepSession(s,STEP,{reelHeld:wind})
}
function hookPike(s) {
  s.pendingFish={catchId:s.nextCatchId++, speciesId:'pike',lengthCm:78}
  s.dayStats.casts++
  s.dayStats.bites++
  s.cast.distance=15
  startFight(s)
  for (let n=0;n<3000 && s.fight;n++) {
    reel(s)
    const f=s.fight
    if (f?.phase==='thrash' && f.distance>=9 && f.distance<=13 && f.tension>=.75 && f.tension<=.92) break
  }
  s.clockMin=1060
}
export function stageScene(name,seed=7) {
  const s=createSeason(seed)
  if (name==='title') return s
  openingSales(s)
  s.clockMin=965
  if (name==='chart') {
    s.gear.bait='worm'
    return s
  }
  afternoon(s)
  if (name==='journal') {
    s.mode='chart'
    s.journalOpen=true
    return s
  }
  hookPike(s)
  if(name==='ledger') {
    while(s.mode==='fighting'||s.mode==='landing') reel(s)
    if(s.mode==='deciding') stepSession(s,STEP,{presses:['keep']})
    clearCast(s)
    s.clockMin=1380
    endDay(s)
  }
  return s
}
