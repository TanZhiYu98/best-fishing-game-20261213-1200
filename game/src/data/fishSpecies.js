// Length in centimetres, speed in metres per second.
function fish(name, min, max, basePrice, pull, runSpeed, staminaSec, weightK, behaviour, ratio, color) {
  return { name, min, max, meanLen:(max+min)/2, basePrice, pull, runSpeed, staminaSec, weightK, behaviour, ratio, color }
}
export const SPECIES = {
  perchlet: fish('Reed Perchlet', 12,22, 4,.25,.5,4,14,'nervous',.38,'#a8a23a'),
  darter: fish('Silver Darter', 18,30, 9,.35,1.6,6,8,'dart',.20,'#b9c9d6'),
  carp: fish('Mudback Carp', 35,70, 14,.55,1.05,12,18,'bulldog',.40,'#8c6a2f'),
  pike: fish('Copperjaw Pike', 50,95, 28,.80,1.4,13,8,'thrasher',.17,'#4f6b3a'),
  trout: fish('Lantern Trout', 30,55, 13,.54,1.6,9,12,'leaper',.27,'#687664'),
  eel: fish('Moonscale Eel', 50,110, 16,.64,.8,10,3,'roller',.07,'#2e3540'),
  sturgeon: fish('Greywhisker Sturgeon', 110,180, 91,1,2,28.6,9,'deep',.14,'#6e7378')
}
export const SPECIES_ORDER = Object.keys(SPECIES)

function pattern(run, thrash, tire, low=1.2, high=2.6) {
  return { run, thrash, tire, low, high }
}
export const BEHAVIOURS = {
  nervous: pattern(.3,.2,.5,.6,1.2),
  dart: pattern(.5,.1,.4,.6,1.2),
  bulldog: pattern(.55,.1,.35,2,3.5),
  thrasher: pattern(.35,.35,.3),
  leaper: pattern(.4,.3,.3),
  roller: pattern(.3,.4,.3),
  deep: pattern(.6,.15,.25,2,3.5)
}
