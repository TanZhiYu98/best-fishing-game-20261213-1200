// Feeding activity by light level.
function light(waitMul, perchlet, darter, carp, pike, trout, eel, sturgeon) {
  return { waitMul, activity:{ perchlet, darter, carp, pike, trout, eel, sturgeon } }
}
export const TIMES = {
  dawn: light(.8, 1,.8,1.5,1.2,1.8,.3,1),
  day: light(1.2, 1.3,1.5,.6,.7,.6,.1,.2),
  dusk: light(.75, 1,1,1.5,1.6,1.2,.9,.6),
  night: light(1, .3,.2,.8,.4,.3,2.2,1.8)
}
