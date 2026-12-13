// Shop quotes compare each offer with the rig actually in use.
import { BAITS, CATALOG, SHOP_ORDER } from '../data/tackleCatalog.js'

export function slotFor(id) {
  return Object.keys(CATALOG).find(key => Object.hasOwn(CATALOG[key], id))
}
export function offers(s) {
  return SHOP_ORDER.filter(id => !s.owned.has(id) && !(id==='ash' && s.owned.has('heron')))
}
export function buyItem(s, id) {
  if (!offers(s).includes(id)) return {ok:false, reason:'unavailable'}
  const slot = slotFor(id)
  const item = CATALOG[slot][id]
  if (s.marks < item.price) return {ok:false, reason:'marks'}
  s.marks -= item.price
  if (item.pack) s.baitStock[id] += item.pack
  else s.owned.add(id)
  s.gear[slot] = id
  return {ok:true}
}
export function upgradePreview(s, id) {
  const slot = slotFor(id)
  const old = CATALOG[slot][s.gear[slot]]
  const item = CATALOG[slot][id]
  const change = field => old[field] + ' → ' + item[field]
  switch (slot) {
    case 'rod': return 'Cast ' + change('maxCast') + ' m, strike window ' + change('biteWindow') + ' s'
    case 'reel': return 'Reel ' + change('speed') + ' m/s'
    case 'creel': return 'Creel ' + change('capacity')
    case 'line': return 'Strength ' + change('strength')
    case 'bait': return {
      grub:'Night eels and sturgeon', spinner:'Cast 15% farther for pike and trout', dough:'Attract carp and perchlets'
    }[id]
  }
}
export function selectBait(s, id) {
  if (BAITS[id] && (s.owned.has(id) || s.baitStock[id]>0)) s.gear.bait = id
  else s.toast = { text:'Buy this bait at the evening shop', t:2 }
}
export function spendBait(s) {
  const id = s.gear.bait
  if (BAITS[id].pack && --s.baitStock[id] === 0) {
    s.gear.bait = 'worm'
    s.toast = { text:'Out of ' + BAITS[id].name.toLowerCase() + ', back to worms', t:3 }
  }
}
