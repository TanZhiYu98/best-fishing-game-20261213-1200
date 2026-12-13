// Seeded droplets, impact crowns and widening wakes.
import { createRandom } from '../core/seededRandom.js'
import { COLORS, oval, path } from './palette.js'
import { castX, waveHeight } from './skyAndWater.js'

export function drawRings(c,x,y,t,size) {
  for(let i=0;i<3;i++) {
    const r=(t+i/3)%1
    c.save()
    c.globalAlpha*=1-r
    oval(c,x,y,size*r,size*r*.16,null,COLORS.foam,3*(1-r)+.5)
    c.restore()
  }
}
export function drawSpray(c,x,y,t,size,seed) {
  const rng=createRandom(seed)
  c.save()
  c.translate(x,y)
  c.scale(size,size)
  const drops=[new Path2D(),new Path2D()]
  for(let i=0;i<57;i++) {
    const u=(t+rng.next())%1
    const travel=rng.range(-188,188), peak=rng.range(8,124)
    const px=travel*u, py=-4*peak*u*(1-u)
    const row=drops[i%2]
    const w=1.2+rng.next()*2,h=2+rng.next()*4,a=travel*.005
    row.moveTo(px+w*Math.cos(a),py+w*Math.sin(a))
    row.ellipse(px,py,w,h,a,0,Math.PI*2)
  }
  path(c,drops[0],'#90dfde')
  path(c,drops[1],'#eefcf4')
  for(const side of [-1,1]) {
    c.save()
    c.scale(side,.92+Math.sin(t*6.28)*.1)
    path(c,'M0 6Q58 -9 70 -58Q72 -39 67 -29Q100 -69 146 -77Q123 -67 102 -30Q133 -46 149 -38Q124 -38 108 -10Q176 -29 206 2Q171 -5 131 12Z','#81d5cdcc')
    path(c,'M0 5Q41 6 73 -29L68 -10Q105 -41 114 -52Q99 -18 91 -14Q136 -26 164 -13Q131 -15 125 -5Q161 -9 198 3Q160 1 112 14Q70 18 0 5','#e1fff3')
    path(c,'M60 18Q108 18 135 11Q116 22 60 18M110 -62Q124 -73 147 -77L130 -69Z','#fffceb')
    c.restore()
  }
  c.restore()
}
export function drawEffects(c,s) {
  for (const effect of s.effects) {
    const x=castX(effect.distance),y=waveHeight(x,s.simTime)
    const u=effect.t/.85
    c.save()
    c.globalAlpha=1-u
    drawRings(c,x,y,u,effect.type==='nibble'?48:130)
    if (effect.type!=='nibble') drawSpray(c,x,y,u,effect.type==='bite' ? .53 : .32,effect.seed)
    c.restore()
  }
}
