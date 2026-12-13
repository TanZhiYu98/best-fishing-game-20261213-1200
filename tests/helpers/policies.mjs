// Distinct controls for the same simulated line.
export const reader = {
  strike:b => b.phase === 'bite' && b.window - b.remaining >= .25-1e-9,
  reel:f => (f.phase === 'tire' || f.cue === 'tire') && f.tension < .8
}
export const masher = {
  strike:b => b.dip > 0 || b.phase === 'bite',
  reel:()=>true
}
export const idle = { strike:()=>false, reel:()=>false }
