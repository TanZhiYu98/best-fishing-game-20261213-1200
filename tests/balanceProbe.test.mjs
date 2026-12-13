// Reproducible policy, population and progression checks.
import test from 'node:test'
import assert from 'node:assert/strict'
import { reader, masher, idle } from './helpers/policies.mjs'
import { sampleFights, base, strong, full, average, bestCell, simulateDay, simulateSeason } from './helpers/simulate.mjs'
import { SPECIES_ORDER } from '../game/src/data/fishSpecies.js'
import { SPOTS } from '../game/src/data/fishingSpots.js'
import { BAITS } from '../game/src/data/tackleCatalog.js'
import { SLOTS } from '../game/src/core/dayClock.js'
import { createRandom } from '../game/src/core/seededRandom.js'
import { meanWait, rollWait } from '../game/src/sim/biteClock.js'
import { chooseSpecies, speciesShares } from '../game/src/sim/fishRoll.js'
import { castDistance } from '../game/src/sim/castControl.js'

const spots=Object.keys(SPOTS)
const fmt=n=>n.toFixed(2)
const sample=(n,trial)=>Array.from({length:n},(_,i)=>trial(i+1))
const within=(n,low,high)=>assert.ok(n>=low && n<=high,n+' outside '+low+'–'+high)

test('B1–B5 · 400 fights per policy and species', () => {
  const times={perchlet:[3,8],darter:[4,10],carp:[8,22],pike:[8,22],trout:[6,18],eel:[10,25],sturgeon:[15,40]}
  console.log('B1–5 species reader mash idle seconds')
  for(const id of SPECIES_ORDER) {
    const read=sampleFights(id,base,reader)
    const mash=sampleFights(id,base,masher)
    const still=sampleFights(id,base,idle)
    const upgraded=id==='sturgeon'?sampleFights(id,strong,reader):null
    const seconds=(upgraded??read).seconds
    console.log(id,read.rate,mash.rate,still.rate,fmt(seconds),upgraded?'braid+brass '+upgraded.rate:'')
    if(['carp','pike','trout','eel'].includes(id)) {
      assert.ok(read.rate>=.70)
      assert.ok(mash.rate<=.35)
    }
    if (id==='perchlet') assert.ok(mash.rate>=.80)
    assert.equal(still.rate,0)
    if (upgraded) assert.ok(read.rate<=.35 && upgraded.rate>=.60)
    within(seconds,...times[id])
  }
})
function population(spot,band,slot) {
  const rng=createRandom(415)
  const shares=speciesShares(spot,band,slot,BAITS.worm)
  const counts={}
  for(let i=0;i<5000;i++) {
    const id=chooseSpecies(shares,rng)
    counts[id]=(counts[id]??0)+1
  }
  return counts
}
test('B6–B8 · waits and species by place and light', () => {
  const modes=[]
  for (const id of spots) {
    const rng=createRandom(75)
    const waits=SLOTS.map(slot=>{
      const mean=meanWait(SPOTS[id],slot,BAITS.worm)
      return average(sample(2000,()=>rollWait(mean,rng)))
    })
    const counts=population(SPOTS[id],'near','day')
    const mode=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0]
    modes.push(mode)
    console.log('B6–8',id,waits.map(fmt).join(' '),mode,counts[mode])
    for(const wait of waits) within(wait,3,14)
    assert.ok(waits[2]<=.75*waits[1])
  }
  const eels=slot=>population(SPOTS.pilings,'far',slot).eel / 5000
  console.log('B7 eel day/night',eels('day'),eels('night'))
  assert.ok(eels('night')>=3*eels('day'))
  assert.equal(new Set(modes).size,3)
})
test('B9–B10 · full tackle marks per active minute', () => {
  const winners=new Set(), baits=new Set()
  console.log('B9–10 reedbed pilings channel')
  for (const slot of SLOTS) {
    const cells=spots.map(id=>bestCell(full,id,slot))
    const winner=cells.reduce((a,b)=>a.ev>b.ev?a:b)
    winners.add(winner.spotId)
    cells.forEach(cell=>baits.add(cell.bait))
    console.log(slot,...cells.map(e=>e.bait+' '+fmt(e.ev)),winner.spotId)
  }
  assert.equal(winners.size,3)
  assert.equal(baits.size,4)
})
test('B11 · ten thousand full casts per rig', () => {
  const rng=createRandom(15)
  const longest=Math.max(...sample(10000,()=>castDistance(1,base,rng)))
  const far=average(sample(10000,()=>Number(castDistance(1,{...base,bait:'spinner'},rng)>=20)))
  console.log('B11 willow max, spinner share',longest,far)
  assert.ok(longest<=18 && far>=.05)
})
test('B12 · greedy daily sales, 50 seeds', () => {
  const sales=gear=>average(sample(50,seed=>simulateDay(seed,gear)))
  const a=sales(base), b=sales(full)
  console.log('B12 base/full/ratio',a,b,fmt(b/a))
  within(a,45,90)
  within(b,180,320)
  within(b/a,2.5,4.5)
})
test('B13 · seven-day skiff sales goal, 30 seeds', () => {
  const wins=upgrade=>sample(30,seed=>simulateSeason(seed,upgrade)).filter(Boolean).length
  const upgraded=wins(true), starter=wins(false)
  console.log('B13 upgrades / no upgrades',upgraded,starter,'of 30')
  assert.ok(upgraded>=18 && starter<=6)
})
