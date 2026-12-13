// The season invitation, pause curtain and final reckoning.
import { COLORS as k, box, label, button } from './palette.js'
import { GOAL } from '../sim/seasonState.js'

export function drawTitle(c,s,hits) {
  box(c,283,95,714,530,'#12223df2',21,'#f1c969',3)
  box(c,294,106,692,508,null,16,'#c79450')
  label(c,'Lanternmere',640,202,89,k.gold,'center',700,'display')
  label(c,'A season on the tarn',640,270,35,k.ivory,'center',500,'display')
  label(c,'Earn '+GOAL+' marks in 7 days for the Lantern Skiff.',640,349,26,k.ivory,'center')
  label(c,'Hold Space or click and hold to cast. Let go to send it.',640,410,22,k.ivory,'center',500)
  label(c,'Strike on the dunk. Reel when the fish tires.',640,448,23,k.calm,'center')
  button(c,hits,'confirm','Start fishing',468,507,344,68,'primary')
}
export function drawPause(c,s,hits) {
  box(c,0,0,1280,720,'#07192bc4')
  label(c,'Paused',640,245,72,k.ivory,'center',700,'display')
  label(c,'Hold to reel. Release during a run. Backspace cancels a cast.',640,334,24,k.ivory,'center')
  button(c,hits,'pause','Resume',477,402,326,64,'primary')
}
export function drawSeasonEnd(c,s,hits) {
  box(c,167,115,946,490,'#11253df5',15,k.gold,3)
  label(c,'Day 7 earned '+s.ledger.at(-1).total+' marks',640,200,38,k.ivory,'center')
  const result=s.seasonEarned>=GOAL?'Lantern Skiff bought':'Short by '+(GOAL-s.seasonEarned)+' marks'
  label(c,result,640,297,63,k.gold,'center',700,'display')
  label(c,s.seasonEarned+' marks earned in seven days',640,381,30,k.ivory,'center')
  button(c,hits,'confirm','New season',481,471,318,64,'primary')
}
