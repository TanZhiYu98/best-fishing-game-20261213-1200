// An ink chart with live drop-off forecasts for the equipped bait.
import { SPOTS } from '../data/fishingSpots.js'
import { BAITS } from '../data/tackleCatalog.js'
import { meanWait } from '../sim/biteClock.js'
import { reach, bandFor } from '../sim/castControl.js'
import { speciesShares } from '../sim/fishRoll.js'
import { SLOTS, formatClock, timeSlotAt, nextSlotStart } from '../core/dayClock.js'
import { COLORS as k, box, label, path, oval, button, parchment, cap, gradient } from './palette.js'
import { drawFish } from './fishSprites.js'

function drawTarn(c) {
  const lake='M553 131C632 147 610 186 692 172S834 130 795 233S732 263 764 311S893 324 846 378S734 389 726 490S585 594 551 508S540 424 472 396S376 325 457 292S553 250 523 210S495 126 553 131Z'
  for(let n=7;n>0;n--) path(c,lake,null,'#a393633e',n*14)
  path(c,lake,gradient(c,405,185,790,450,'#6ca699','#225864','#37827a'),k.teal,3)
  c.save()
  c.clip(new Path2D(lake))
  for(let n=1;n<=4;n++) path(c,lake,null,'#b0ecd64a',n*15)
  for (let i=0;i<62;i++) {
    const x=460+(i*71)%345, y=175+(i*91)%340
    path(c,'M'+x+' '+y+'q6 7 12 0q6 7 12 0',null,'#bbefdf55',2)
  }
  path(c,'M490 295Q610 322 658 231T733 384T638 473',null,'#dae7b8aa',2)
  c.restore()
  c.save()
  c.translate(160,463)
  oval(c,0,0,55,55,null,'#876945',2)
  oval(c,0,0,45,45,null,'#876945')
  for(let i=0;i<8;i++) {
    c.rotate(Math.PI/4)
    const h=i%2?66:34
    path(c,'M-10 0L0 -'+h+'L10 0Z',i===7?k.red:k.teal)
    path(c,'M0 0L0 -'+h+'L10 0Z',k.paper,k.teal)
  }
  c.restore()
  label(c,'N',160,380,23,k.teal,'center',700,'display')
}
function timeDial(c,slot,minutes) {
  const center=1041
  SLOTS.forEach((part,i)=>{
    const x=center+(i-1.5)*97
    const active=slot===part
    box(c,x-47,46,94,55,active?k.teal:'#d4c69d',6)
    label(c,cap(part),x,74,23,active?k.ivory:k.ink,'center',700)
  })
  label(c,formatClock(minutes),center,132,32,k.teal,'center',700)
}
function forecast(c,s,hits,id,x,y,mx,my) {
  const spot=SPOTS[id], slot=timeSlotAt(s.clockMin), bait=BAITS[s.gear.bait]
  const metres=reach(s.gear), band=bandFor(spot,metres)
  const shares=speciesShares(spot,band,slot,bait,s.favour[id])
  const wait=meanWait(spot,slot,bait)
  const active=s.selected===id
  const ink=active?k.ivory:k.ink
  const end=x<500?x+392:x
  path(c,'M'+end+' '+(y+79)+'L'+mx+' '+my,null,k.ink,6)
  path(c,'M'+end+' '+(y+79)+'L'+mx+' '+my,null,k.gold,3)
  oval(c,mx,my,24,24,active?k.gold:k.ivory,k.navy,4)
  label(c,Object.keys(SPOTS).indexOf(id)+1,mx,my,26,k.navy,'center',800)
  box(c,x,y,392,198,active?k.teal:'#f9efd2',11,active?k.gold:'#917450',active?5:2)
  label(c,spot.name,x+18,y+31,34,ink,'left',700,'display',352)
  label(c,spot.depth+'    Bites '+(wait<6?'brisk':wait<10?'steady':'slow'),x+18,y+72,25,active?k.gold:k.teal)
  const ids=Object.keys(shares).sort((a,b)=>shares[b]-shares[a])
  for (let i=0;i<ids.length;i++) {
    const fx=x+18+i*91
    drawFish(c,ids[i],fx,y+114,77)
    label(c,Math.round(100*shares[ids[i]])+'%',fx+37,y+143,22,ink,'center')
  }
  const far=spot.far?'Far water from '+spot.farStart+' m':'Shallows'
  label(c,far+' · Reach '+Number(metres.toFixed(1))+' m',x+18,y+176,22,ink,'left',550,'ui',356)
  const action={spot:id}
  hits.push({x,y,w:392,h:198,action,word:spot.name})
  hits.push({x:mx-25,y:my-25,w:50,h:50,action,word:spot.name,marker:true})
}
export function drawChart(c,s,hits) {
  parchment(c)
  const slot=timeSlotAt(s.clockMin)
  drawTarn(c)
  label(c,cap(slot)+' on Lanternmere. Where to fish?',54,79,56,k.teal,'left',700,'display',767)
  timeDial(c,slot,s.clockMin)
  forecast(c,s,hits,'reedbed',54,141,565,210)
  forecast(c,s,hits,'pilings',835,177,727,309)
  forecast(c,s,hits,'channel',292,377,710,454)
  label(c,'Day '+s.day+' · '+BAITS[s.gear.bait].name,878,453,26,k.teal,'left',700,'ui',333)
  label(c,s.spotId===s.selected?'Already here':'Travel takes 40 min',878,496,23)
  label(c,'Favour '+s.favour[s.selected]+' / 3',878,535,23)
  box(c,56,592,1166,2,'#947750')
  button(c,hits,'journal','Journal  J',54,611,180,61)
  label(c,'1–4  Change bait',265,642,22)
  const next=timeSlotAt(nextSlotStart(s.clockMin))
  button(c,hits,'waitSlot',slot==='night'?'End day':'Wait until '+next,644,611,266,61)
  button(c,hits,'confirm','Fish here',926,611,300,61,'primary')
}
