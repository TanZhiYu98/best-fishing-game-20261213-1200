// Draw the live shore or an open book and retain only visible hit targets.
import { drawSky, drawWater, castX, waveHeight } from './skyAndWater.js'
import { drawBankAndAngler, drawLine, drawReeds } from './anglerAndRod.js'
import { drawFish, drawSilhouette } from './fishSprites.js'
import { drawRings, drawSpray, drawEffects } from './splashEffects.js'
import { drawHudBar, drawCastPanel, ribbon } from './hudBar.js'
import { drawFightPanel, drawCueBanner } from './fightGauge.js'
import { drawCatchCard } from './catchCard.js'
import { drawChart } from './chartScreen.js'
import { drawLedger } from './ledgerScreen.js'
import { drawJournal } from './journalScreen.js'
import { drawPause, drawSeasonEnd, drawTitle } from './titleScreen.js'
import { weightOf } from '../sim/fishRoll.js'
import { COLORS as k, oval, box, path } from './palette.js'

function castFloat(c,s,tip,x,y) {
  const t=s.cast.flightT, b=s.bite
  const dunk=b?.phase==='bite'
  x=tip.x+(x-tip.x)*t
  y=tip.y+(y-tip.y)*t-410*t*(1-t)+(dunk?14:b?.dip>0?4:0)
  if (b && b.remaining<1.5) {
    const fish=s.pendingFish
    c.save()
    c.globalAlpha=.4
    c.translate(x,y+26)
    if (x>950) c.scale(-1,1)
    drawSilhouette(c,fish.speciesId,dunk?0:b.remaining*90,0,70+fish.lengthCm*1.15,.08)
    c.restore()
  }
  drawLine(c,tip,{x,y:y-19},dunk?.9:.12)
  if (b) drawRings(c,x,y, s.simTime*.7,54)
  box(c,x-2,y-41,4,50,k.navy)
  box(c,x-3,y-42,6,14,'#ff4023',2)
  oval(c,x,y-7,10,16,k.ivory,k.navy,2)
  path(c,'M'+(x-10)+' '+(y-7)+'a10 16 0 0 1 20 0Z','#ed4128')
  if (dunk) ribbon(c,'Strike!',Math.min(1150,x),108,233)
}
function hooked(c,s,tip,x,y) {
  const f=s.fight, {speciesId:id,lengthCm:cm}=f.fish
  const thrash=f.phase==='thrash', pulse=Math.sin(f.phaseTime*28)
  const length=Math.min(375,128+cm*2.86)
  const jump=thrash?(id==='trout'?169:114):0
  const mouth={ x, y:y-jump+(thrash?pulse*9:28) }
  const angle=(thrash ? .51 : .09)+pulse*(thrash ? .056 : .012)
  const flip=x+length*.91>1276
  const center=x+(flip?-1:1)*length*.46
  oval(c,center,y+38,length*.54,21,'#092e367c')
  drawRings(c,center,y+10,f.t*.85,length*.75)
  if (thrash) drawSpray(c,center,y-16,f.phaseTime,.98,f.fish.catchId)
  // Use the same reflection and tail pose on both sides of the waterline.
  for(const submerged of [false,true]) {
    c.save()
    if (submerged) {
      c.beginPath()
      c.rect(250,y,1030,720-y)
      c.clip()
    }
    c.translate(x,mouth.y)
    if(flip) c.scale(-1,1)
    c.globalAlpha=submerged ? .45 : thrash ? 1 : .85
    const roll=thrash && id==='eel' ? Math.cos(f.phaseTime*8) : 1
    c.scale(1,roll)
    drawFish(c,id,0,0,length,angle,pulse*.11,submerged)
    c.restore()
  }
  if (thrash) drawSpray(c,center+(flip?-83:83),y+13,f.phaseTime,.7,46)
  drawLine(c,tip,mouth,f.tension)
  oval(c,x-3,mouth.y,7,7,null,k.ivory,3)
  oval(c,x-8,mouth.y-8,5,9,'#f4562d',k.navy,1.5,-.6)
}
function shore(c,s,hits,reduced) {
  c.save()
  const fish=s.pendingFish
  const u=s.landing?.t ?? 1
  if (!reduced && u<.25) {
    const amount=Math.min(8,1+weightOf(fish.speciesId,fish.lengthCm))*(1-u*4)
    c.translate(amount*Math.sin(u*135),amount*Math.cos(u*141))
  }
  drawSky(c,s)
  drawWater(c,s)
  const tip=drawBankAndAngler(c,s)
  const x=castX(s.cast.distance),y=waveHeight(x,s.simTime)
  if (s.bite || s.mode==='flying') castFloat(c,s,tip,x,y)
  if (s.fight) hooked(c,s,tip,x,y)
  if (s.mode==='landing') {
    const a=u/.7
    drawFish(c,fish.speciesId,x-110*a,y-185*a-155*Math.sin(Math.PI*a),200,-.4+a*.6)
  }
  drawEffects(c,s)
  drawReeds(c,s)
  c.restore()
  if (s.mode==='title') return drawTitle(c,s,hits)
  if (s.mode==='seasonEnd') return drawSeasonEnd(c,s,hits)
  drawHudBar(c,s)
  if (s.fight) {
    drawCueBanner(c,s)
    drawFightPanel(c,s)
  } else if (s.mode==='deciding') drawCatchCard(c,s,hits)
  else if (!s.landing) drawCastPanel(c,s,hits)
}
export function createRenderer(canvas) {
  const c=canvas.getContext('2d',{alpha:false})
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let hits=[]
  function target(x,y) {
    return hits.find(b=>x>=b.x && x<=b.x+b.w && y>=b.y && y<=b.y+b.h)
  }
  function draw(s,input={}) {
    c.lineJoin=c.lineCap='round'
    hits=[]
    if(s.journalOpen) drawJournal(c,s,hits)
    else if(s.mode==='chart') drawChart(c,s,hits)
    else if(s.mode==='ledger' || s.mode==='shop') drawLedger(c,s,hits)
    else shore(c,s,hits,reduced)
    if(s.toast && s.mode!=='biteWindow' && !s.fight && !s.landing && !s.journalOpen) {
      ribbon(c,s.toast.text,640,115,646)
    }
    if (s.paused) {
      hits=[]
      drawPause(c,s,hits)
    }
    const hover=input.canvasPoint && target(input.canvasPoint.x,input.canvasPoint.y)
    const b=input.focus ?? hover
    if (b) box(c,b.x-3,b.y-3,b.w+6,b.h+6,null,10,k.gold,4)
  }
  return { draw, hitTest:(x,y)=>target(x,y)?.action, buttons:()=>hits.filter(b=>!b.marker) }
}
