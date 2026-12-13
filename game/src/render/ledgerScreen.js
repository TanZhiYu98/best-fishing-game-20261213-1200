// Open book of sold fish and the upgrades their sale can fund.
import { SPECIES } from '../data/fishSpecies.js'
import { CATALOG } from '../data/tackleCatalog.js'
import { offers, slotFor, upgradePreview } from '../sim/tackleShop.js'
import { journalCount } from '../sim/speciesJournal.js'
import { GOAL } from '../sim/seasonState.js'
import { COLORS as k, box, label, button, parchment, gradient } from './palette.js'
import { drawFish } from './fishSprites.js'

function sale(c,entry) {
  const {rows,day,total,stats}=entry
  label(c,'Day '+day+' ledger',64,79,51,k.teal,'left',700,'display')
  label(c,rows.length+' sold',598,84,27,k.red,'right')
  box(c,64,117,534,2,'#886e43')
  const gap=Math.min(55,289/rows.length)
  rows.forEach((fish,i)=>{
    const y=127+gap*(i+.5)
    const compact=gap<41
    drawFish(c,fish.speciesId,62,y,compact?59:89)
    label(c,SPECIES[fish.speciesId].name,166,y,compact?22:25,k.ink,'left',700,'display',236)
    label(c,fish.lengthCm+' cm',510,y,compact?22:24,k.ink,'right',500)
    label(c,fish.price,589,y,compact?23:29,k.teal,'right',800)
    box(c,64,y+gap*.49,534,1,'#97764877')
  })
  if (!rows.length) label(c,'No fish kept today',332,250,32,k.ink,'center',600,'display')
  box(c,52,432,551,126,k.teal,8)
  label(c,'Day '+day+' earned',327,459,30,k.ivory,'center',650)
  label(c,total+' marks',327,514,72,k.gold,'center',700,'display',512)
  const text=Object.entries(stats).map(([id,n])=>id[0].toUpperCase()+id.slice(1)+' '+n).join('   ')
  label(c,text,324,588,22,k.ink,'center',600,'ui',554)
}
function shop(c,s,hits) {
  label(c,'Tackle shop',674,79,49,k.teal,'left',700,'display')
  label(c,s.marks+' marks',1213,83,30,k.red,'right',750,'ui',195)
  box(c,671,117,547,2,'#886e43')
  const stock=offers(s)
  const gap=Math.min(96,468/stock.length)
  stock.forEach((id,i)=>{
    const y=124+i*gap, item=CATALOG[slotFor(id)][id]
    const short=item.price-s.marks
    const cost=item.price+(item.pack?' for '+item.pack:'')
    const large=gap>=78
    const ink=short>0?'#605844':k.teal
    label(c,item.name,672,y+gap*.28,large?30:24,ink,'left',700,'display',265)
    label(c,cost,1040,y+gap*.28,large?25:22,ink,'right',700,'ui',108)
    label(c,upgradePreview(s,id),672,y+gap*.73,22,ink,'left',500,'ui',373)
    button(c,hits,{buy:id},short>0?'Need '+short+' more':'Buy',1058,y+gap/2-23,160,46,short>0?'disabled':'normal')
    box(c,672,y+gap,544,1,'#99784891')
  })
}
export function drawLedger(c,s,hits) {
  parchment(c)
  box(c,610,29,60,574,gradient(c,610,0,670,0,'#75593000','#75593036','#75593000'))
  box(c,639,29,2,574,'#8e7956')
  sale(c,s.ledger.at(-1))
  shop(c,s,hits)
  box(c,44,607,1192,75,k.navy,8)
  label(c,'Season '+s.seasonEarned+' / '+GOAL+' toward the Lantern Skiff',63,645,26,k.ivory,'left',600,'display',537)
  label(c,'Journal '+journalCount(s)+' / 7 species',671,645,23,k.ivory)
  button(c,hits,'confirm',s.mode==='ledger'?'Visit shop':'Start day '+(s.day+1),951,617,266,55,'primary')
}
