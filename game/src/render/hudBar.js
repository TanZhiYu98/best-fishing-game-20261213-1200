// The sky rail holds lake time, creel slots and the value still on the bank.
import { formatClock, timeSlotAt } from '../core/dayClock.js'
import { SPOTS } from '../data/fishingSpots.js'
import { BAITS, CREELS, RODS } from '../data/tackleCatalog.js'
import { creelValue } from '../sim/creelLedger.js'
import { GOAL } from '../sim/seasonState.js'
import { reach } from '../sim/castControl.js'
import { COLORS as k, box, label, cap, oval, path, button } from './palette.js'
import { drawFish } from './fishSprites.js'

const icons=new Map()
function creelIcon(c,id,x,width) {
  const key=id+width
  if(!icons.has(key)) {
    const icon=document.createElement('canvas')
    icon.width=width+2
    icon.height=24
    const ink=icon.getContext('2d')
    ink.lineCap='round'
    drawFish(ink,id,1,12,width)
    icons.set(key,icon)
  }
  c.drawImage(icons.get(key),x,33)
}
export function drawHudBar(c,s) {
  box(c,0,0,1280,64,k.hud)
  box(c,0,62,1280,2,'#dbb665')
  const slot=timeSlotAt(s.clockMin)
  oval(c,33,30,13,13,k.gold)
  if(slot==='night') oval(c,39,26,11,11,k.navy)
  else for(let i=0;i<8;i++) {
    c.save()
    c.translate(33,30)
    c.rotate(i*Math.PI/4)
    box(c,-1,-21,2,5,k.gold)
    c.restore()
  }
  label(c,'Day '+s.day+' / 7',62,31,24,k.ivory)
  label(c,formatClock(s.clockMin)+'  '+cap(slot),198,31,25,k.gold,'left',650,'ui',155)
  label(c,SPOTS[s.spotId].name,373,31,25,k.ivory,'left',700,'display',180)
  for (const x of [184,362,568,805,1069]) box(c,x,12,1.5,38,'#dbb66588')
  const capacity=CREELS[s.gear.creel].capacity
  label(c,'Creel '+s.creel.length+'/'+capacity,686,19,25,k.ivory,'center',700)
  const cell=capacity>6?20:33
  for(let i=0;i<capacity;i++) {
    const x=686+(i-capacity/2)*cell
    if(s.creel[i]) creelIcon(c,s.creel[i].speciesId,x,cell-2)
    else oval(c,x+cell/2,45,cell*.39,5,null,'#91a7ad',1.5)
  }
  label(c,'Today '+creelValue(s)+' marks',936,31,30,k.gold,'center',800,'ui',238)
  label(c,'Season '+s.seasonEarned+' / '+GOAL,1174,31,22,k.ivory,'center',650,'ui',185)
}
export function drawCastPanel(c,s,hits) {
  box(c,11,336,229,366,k.navy,14,'#d1b374',2)
  const rig=s.gear
  const bait=BAITS[s.cast.bait ?? rig.bait]
  const casting=s.mode==='charging', ready=s.mode==='aiming'
  const name=casting?'Let go to cast':ready?'Hold to cast':s.mode==='biteWindow'?'Strike now!':s.mode==='flying'?'Casting…':s.mode==='escaped'?'Missed':'Watch the float'
  label(c,name,125,376,29,k.gold,'center',700,'display',207)
  label(c,RODS[rig.rod].name,125,421,23,k.ivory,'center')
  const stock=bait.pack && !s.cast.bait?' ×'+s.baitStock[rig.bait]:''
  label(c,bait.name+stock,125,455,22,k.ivory,'center',500,'ui',205)
  const metres=s.cast.distance || s.cast.power*reach(rig)
  label(c,ready?'Reach '+reach(rig).toFixed(1)+' m':metres.toFixed(1)+' m',125,503,28,k.calm,'center')
  box(c,28,532,194,10,'#435670',5)
  box(c,28,532,194*(ready?1:Math.min(1,metres/reach(rig))),10,k.gold,5)
  if (ready) {
    button(c,hits,'chart','Chart  M',26,565,198)
    button(c,hits,'journal','Journal  J',26,630,198)
  } else if (s.mode!=='escaped') {
    const tip=casting?'Aim for the peak':s.mode==='biteWindow'?'Click or Space':'Wait for a dunk'
    label(c,tip,125,586,22,k.ivory,'center',500,'ui',202)
    button(c,hits,'cancel','Cancel cast',26,630,198)
  }
}
export function ribbon(c,word,x,y,w,accent=k.gold) {
  c.save()
  c.translate(x,y)
  c.scale(w/440,1)
  path(c,'M-219 -28H219L205 0L219 28H-219L-205 0Z',k.navy,accent,2)
  for (const a of [-187,187]) path(c,'M'+a+' -7l5 7l-5 7l-5 -7Z',accent)
  c.restore()
  label(c,word,x,y,32,accent,'center',700,'display',w*.80)
}
