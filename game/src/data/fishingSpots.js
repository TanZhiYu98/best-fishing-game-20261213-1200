// Relative abundance on either side of each drop-off.
export const SPOTS = {
  reedbed: {
    name:'Reedbed Shallows', depth:'1–3 m', baseWait:6, farStart:Infinity,
    near:{ perchlet:60, carp:22, pike:5, darter:5 }
  },
  pilings: {
    name:'Ferry Pilings', depth:'4–7 m', baseWait:8, farStart:20,
    near:{ darter:55, perchlet:15, carp:5, eel:18 },
    far:{ darter:25, eel:35, trout:25, pike:15 }
  },
  channel: {
    name:'Black Channel', depth:'8–16 m', baseWait:11, farStart:24,
    near:{ darter:20, trout:45, eel:25 },
    far:{ pike:38, trout:20, eel:30, sturgeon:22 }
  }
}
