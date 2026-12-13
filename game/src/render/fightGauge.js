// Show both current strain and the next movement on the line.
import { COLORS as k, box, label, path, oval } from './palette.js'
import { ribbon } from './hudBar.js'
import { weightOf } from '../sim/fishRoll.js'

const advice = { run:"It's running, ease off", thrash:'Thrashing! Hold steady', tire:"It's tiring, reel in" }
const nextMove = { run:'Run coming', thrash:'Thrash coming', tire:'Get ready to reel' }
export function drawCueBanner(c,s) {
  const { phase,cue }=s.fight
  ribbon(c,advice[phase],591,111,466,phase==='tire'?k.calm:k.gold)
  if(cue && cue!==phase) {
    box(c,471,143,240,42,k.navy,6)
    label(c,nextMove[cue],591,164,23,cue==='tire'?k.calm:k.ivory,'center',700)
  }
}
function arc(c,start,end,ink) {
  const p=new Path2D()
  p.arc(125,463,79,Math.PI*(1+start),Math.PI*(1+end))
  path(c,p,null,ink,15)
}
export function drawFightPanel(c,s) {
  const { fish,species,tension,distance }=s.fight
  const [word,color]=tension<.15?['Slack','#9bcce9']:tension<.6?['Steady',k.calm]:tension<.9?['Strained',k.strain]:['Snapping',k.snap]
  box(c,10,332,230,373,'#112038f7',17,'#e1bd72',2.5)
  box(c,17,339,216,359,null,12,'#907248')
  label(c,'Line tension',125,364,24,k.ivory,'center')
  c.save()
  c.lineCap='butt'
  arc(c,0,.122,'#92bfd6')
  arc(c,.135,.49,k.calm)
  arc(c,.505,.74,k.strain)
  arc(c,.755,1,k.snap)
  c.restore()
  c.save()
  c.translate(125,463)
  c.rotate(Math.PI*Math.min(1,tension/1.2))
  path(c,'M-93 0L0 -6L0 6Z',k.ivory,k.navy,2)
  oval(c,0,0,10,10,k.gold,k.navy,3)
  c.restore()
  label(c,word,125,500,32,color,'center',800)
  box(c,36,530,178,1.5,'#ad915b')
  label(c,'On the line',125,555,22,k.calm,'center')
  label(c,species.name,125,590,27,k.ivory,'center',700,'display',201)
  label(c,'About '+fish.lengthCm+' cm',125,624,22,k.ivory,'center',500)
  label(c,weightOf(fish.speciesId,fish.lengthCm)+' kg · '+Math.round(distance)+' m out',125,666,23,k.gold,'center',700,'ui',197)
}
