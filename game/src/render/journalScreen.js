// Species plates and personal bests for the current season.
import { SPECIES, SPECIES_ORDER } from '../data/fishSpecies.js'
import { journalCount } from '../sim/speciesJournal.js'
import { COLORS as k, parchment, box, label, button } from './palette.js'
import { drawFish, drawSilhouette } from './fishSprites.js'

export function drawJournal(c,s,hits) {
  parchment(c)
  label(c,'The tarn journal',60,87,58,k.teal,'left',700,'display')
  label(c,journalCount(s)+' of 7 species',1210,85,38,k.red,'right',700,'display')
  SPECIES_ORDER.forEach((id,i)=>{
    const { count,bestLen }=s.journal[id]
    const x=53+i%4*298, y=148+Math.floor(i/4)*253
    box(c,x,y,278,226,count?'#fff5d7':'#c6c7ad',10,'#9d885d',2)
    const draw=count?drawFish:drawSilhouette
    const tall=SPECIES[id].ratio>.35
    draw(c,id,x+(tall?36:23),y+82,tall?206:232)
    label(c,count?SPECIES[id].name:'Not yet caught',x+139,y+155,26,k.teal,'center',700,'display',255)
    if(count) label(c,count+' landed · Best '+bestLen+' cm',x+139,y+194,22,k.ink,'center',600,'ui',254)
  })
  button(c,hits,'journal','Close journal',954,560,262,62,'primary')
}
