// Equipment and consumable lots shared by the shop and the water.
export const RODS = {
  willow:{ name:'Willow Rod', price:0, maxCast:18, scatter:.15, biteWindow:.75 },
  ash:{ name:'Ashwood Rod', price:120, maxCast:26, scatter:.08, biteWindow:.85 },
  heron:{ name:'Heronbone Rod', price:320, maxCast:34, scatter:.04, biteWindow:.95 }
}
export const REELS = {
  tin:{ name:'Tin Reel', price:0, speed:1.2 },
  brass:{ name:'Brass Reel', price:110, speed:1.8 }
}
export const LINES = {
  cotton:{ name:'Cotton Line', price:0, strength:1 },
  braid:{ name:'Braided Line', price:90, strength:1.35 }
}
export const CREELS = {
  creel6:{ name:'Wicker Creel', price:0, capacity:6 },
  creel10:{ name:'Deep Creel', price:60, capacity:10 }
}
export const BAITS = {
  worm:{ name:'Garden Worm', price:0, castMul:1, biteMul:()=>1,
    weights:{ trout:1.2, darter:.95, pike:.7, eel:.7 } },
  dough:{ name:'Dough Pellets', price:5, pack:5, castMul:1, biteMul:()=>1.56,
    weights:{ carp:2.5, perchlet:1.95, pike:.65, trout:.35, sturgeon:.65, darter:.7, eel:.7 } },
  spinner:{ name:'Silver Spinner', price:70, castMul:1.15,
    biteMul:slot=>slot==='dawn'||slot==='dusk'?1.17:.63,
    weights:{ pike:3.25, trout:1.5, darter:1.05, perchlet:.28, carp:.14 } },
  grub:{ name:'Glow Grubs', price:10, pack:5, castMul:1, biteMul:slot=>slot==='night'?1.8:1.1,
    weights:{ eel:3.25, sturgeon:2 } }
}
export const CATALOG = { rod:RODS, reel:REELS, line:LINES, creel:CREELS, bait:BAITS }
export const SHOP_ORDER = ['ash','heron','brass','braid','creel10','grub','spinner','dough']
