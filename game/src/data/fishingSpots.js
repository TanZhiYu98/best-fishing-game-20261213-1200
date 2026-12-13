// Relative abundance on either side of each drop-off.
export const SPOTS = {
  reedbed: {
    name:'Reedbed Shallows', depth:'1–3 m', baseWait:6, farStart:Infinity,
    near:{ perchlet:50, carp:30, pike:15, darter:5 }
  },
  pilings: {
    name:'Ferry Pilings', depth:'4–7 m', baseWait:8, farStart:20,
    near:{ darter:45, perchlet:25, carp:15, eel:15 },
    far:{ darter:25, eel:35, trout:25, pike:15 }
  },
  channel: {
    name:'Black Channel', depth:'8–16 m', baseWait:11, farStart:24,
    near:{ darter:30, trout:35, eel:35 },
    far:{ pike:28, trout:30, eel:30, sturgeon:12 }
  }
}
