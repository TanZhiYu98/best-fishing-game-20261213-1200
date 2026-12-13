// Appraise the landing and disclose the value sacrificed in a swap.
import { isFull, smallest } from '../sim/creelLedger.js'
import { priceOf, weightOf } from '../sim/fishRoll.js'
import { SPECIES } from '../data/fishSpecies.js'
import { COLORS as k, label, box, button } from './palette.js'
import { drawFish } from './fishSprites.js'

export function drawCatchCard(c,s,hits) {
  const {speciesId:id,lengthCm:cm}=s.pendingFish
  const full=isFull(s), best=cm>s.journal[id].bestLen
  box(c,256,85,956,214,k.paper,12,k.navy,4)
  const tall=SPECIES[id].ratio>.35
  drawFish(c,id,tall?309:289,201,tall?263:303)
  label(c,SPECIES[id].name,620,124,36,k.ink,'left',700,'display',full?530:380)
  if (best) label(c,'New best!',1182,164,23,k.red,'right')
  label(c,cm+' cm · '+weightOf(id,cm)+' kg',620,164,24)
  const trade=full?'   ·   Swap out '+smallest(s).price+' marks':''
  label(c,'Worth '+priceOf(id,cm)+' marks'+trade,620,199,25,k.teal)
  button(c,hits,full?'swap':'keep',full?'Swap for smallest  S':'Keep  K',620,229,286,50,'primary')
  const release=s.favour[s.spotId]===3?'Release  R   Max favour':'Release  R   +1 favour'
  button(c,hits,'release',release,918,229,269,50)
}
