// Layered highland ridges, a lit watch house and rippled reflections.
import { createRandom } from '../core/seededRandom.js'
import { timeSlotAt } from '../core/dayClock.js'
import { skyFor, waterFor, gradient, path, oval, box } from './palette.js'

const cache = new Map()
const shore = 318
export const waveHeight = (x,t) => 478 + Math.sin(x*.038+t*3)*3 + Math.sin(x*.12-t*4)*1.7
export const castX = distance => Math.min(1240,260+distance*980/36)

export function pine(c,x,y,h,ink,rng) {
  c.save()
  c.translate(x,y)
  c.scale(h/100,h/100)
  const tree=new Path2D('M-1 0L0 -100L1 0Z')
  for(let n=0;n<12;n++) {
    const level=-95+n*6.8
    const span=(n+4)*rng.range(.65,1.35)
    for (const side of [-1,1]) {
      const edge=side*span*rng.range(.75,1.3)
      tree.moveTo(0,level-5)
      tree.lineTo(edge*.57,level+4)
      tree.lineTo(edge*.4,level+4)
      tree.lineTo(edge,level+11)
      tree.lineTo(edge*.6,level+10)
      tree.lineTo(edge*.72,level+13)
      tree.lineTo(0,level+10)
    }
  }
  path(c,tree,ink)
  c.restore()
}
function lanternHouse(c,night) {
  c.save()
  c.translate(1096,294)
  const wall=night?'#67647b':'#ffe1a2'
  const dark='#212942'
  path(c,'M-18 3L-11 -73H11L18 3Z',wall,dark,2)
  path(c,'M0 -73H11L18 3H4Z','#965366')
  path(c,'M-16 -15L14 -32L13 -46L-14 -30Z','#b64039')
  for(const y of [-56,-13]) box(c,-7,y,5,10,dark)
  box(c,-18,-79,36,7,dark)
  box(c,-12,-98,24,19,'#ffce53',2,dark,3)
  path(c,'M-20 -97L0 -113L20 -97ZM-39 1V-18L-19 -35L2 -17V1Z',dark)
  box(c,-35,-17,30,18,'#8f4d4c')
  for(const x of [-31,-20,-13]) box(c,x,-13,4,7,'#ffda62')
  path(c,'M0 -110V-132M-6 -97V-80M6 -97V-80',null,dark,2)
  path(c,'M0 -131Q-17 -139 -28 -129Q-12 -132 0 -122','#bd402c')
  const glow=c.createRadialGradient(0,-88,1,0,-88,53)
  glow.addColorStop(0,'#fffde6')
  glow.addColorStop(.19,'#ffcc5aab')
  glow.addColorStop(1,'#ff9b3800')
  oval(c,0,-88,54,54,glow)
  c.restore()
}
function mountain(c,rng,points,ink,shadow,snow) {
  const p=new Path2D()
  p.moveTo(0,shore)
  let [x,y]=points[0]
  for (const [end,h] of points) {
    for(let k=x;k<end;k+=4) p.lineTo(k,y+(h-y)*(k-x)/(end-x)+rng.range(-3,3))
    x=end
    y=h
  }
  p.lineTo(1280,shore)
  path(c,p,ink)
  for(let i=1;i<points.length-1;i++) {
    const [a,b]=points[i], [l,v]=points[i-1], [r,w]=points[i+1]
    if (b>=v || b>=w) continue
    const facet=new Path2D()
    facet.moveTo(a,b)
    facet.lineTo(l,v)
    facet.lineTo(l-16,318)
    facet.lineTo(a-26,318)
    facet.lineTo(a+3,b+52)
    facet.lineTo(a-15,b+34)
    path(c,facet,shadow)
    if (snow && b<207) {
      c.save()
      c.translate(a,b)
      c.scale((r-l)/215,(Math.min(v,w)-b)/70)
      path(c,'M-47 31L0 0L49 36L20 24L29 41L-1 14L-13 32L-11 20Z',snow)
      c.restore()
    }
  }
}
function paintSky(c,slot) {
  const rng=createRandom(19), night=slot==='night'
  const [top,horizon,mid,hills,ridge]=skyFor(slot)
  box(c,0,0,1280,318,gradient(c,0,40,0,300,top,slot==='dusk'?'#a96585':mid,mid,horizon))
  const x=903, y=slot==='day'?134:201
  if(night||slot==='dusk') for(let i=0;i<110;i++) {
    const r=rng.range(.4,1.6)
    oval(c,rng.next()*1280,rng.range(60,night?243:141),r,r,'#fffbd7ac')
  }
  const halo=c.createRadialGradient(x,y,30,x,y,224)
  halo.addColorStop(0,night?'#ccdeff55':'#ffd474ee')
  halo.addColorStop(1,'#ffb74900')
  oval(c,x,y,224,224,halo)
  oval(c,x,y,night?34:50,night?34:50,night?'#daeaff':'#fff4be')
  for(let i=0;i<27;i++) {
    c.save()
    c.translate(rng.range(0,1280),rng.range(83,241))
    c.scale(rng.range(.35,1.6),rng.range(.3,1))
    path(c,'M-120 0Q-59 -3 -37 -8Q-18 -6 -9 -12Q5 -17 27 -10L116 -6L44 -5L55 -2Z',night?'#a4afe318':'#ffe3ad59')
    c.restore()
  }
  mountain(c,rng,[[0,153],[115,206],[240,135],[326,195],[440,150],[562,232],[622,184],[759,254],[820,218],[914,257],[1040,180],[1120,216],[1240,123],[1280,155]],hills,'#3e315d55',night?'#6b7aa0':'#ffc99f')
  mountain(c,rng,[[0,127],[178,202],[260,225],[361,198],[490,267],[553,229],[715,277],[810,263],[922,301],[1100,235],[1178,192],[1280,224]],ridge,'#27214255')
  box(c,0,234,1280,84,gradient(c,0,234,0,318,'#ffffff00',night?'#8ca4d033':slot==='dawn'?'#fff1d8ce':'#f9bc8f88'))
  for (let layer=0;layer<2;layer++) {
    const ink=layer?'#152f3a':'#2e4054'
    for(let i=0;i<1280;i+=3) {
      const high=Math.pow(Math.min(1,Math.abs(i-840)/610),2)
      const level=310+layer*9-60*high+9*Math.sin(i/65+layer)+6*Math.sin(i/31)
      box(c,i,level,4,Math.max(0,320-level),ink)
      pine(c,i,level+5,rng.range(7,22)*(1+high),ink,rng)
    }
  }
  path(c,'M907 318L970 304L1035 300L1083 288L1145 293L1230 268L1280 258V318Z','#142939')
  for(let i=0;i<36;i++) {
    const x=rng.range(980,1280)
    if (Math.abs(x-1096)>42) pine(c,x,305-(x-980)*.12,rng.range(16,63),'#162c36',rng)
  }
  lanternHouse(c,night)
  for (let i=0;i<6;i++) {
    c.save()
    c.translate(691+i*25,177+Math.sin(i)*13-i*3)
    c.scale(1-i*.095,1-i*.095)
    path(c,'M-14 -5Q-5 -6 0 0Q5 -7 14 -7Q6 -5 0 4Q-6 -3 -14 -5','#28334b')
    c.restore()
  }
}
function landscape(slot) {
  if (cache.has(slot)) return cache.get(slot)
  const surface=document.createElement('canvas')
  surface.width=1280
  surface.height=720
  const c=surface.getContext('2d')
  paintSky(c,slot)
  const [shallow,deep]=waterFor(slot)
  box(c,0,318,1280,402,gradient(c,0,318,0,720,skyFor(slot)[1],shallow,'#206064',deep))
  const rng=createRandom(384)
  for(let j=0;j<295;j+=2) {
    c.globalAlpha=.67*(1-j/310)
    const offset=rng.range(-1,1)*(4+j*.11)
    c.drawImage(surface,0,316-j*.72,1280,2,offset,318+j,1280,2)
  }
  c.globalAlpha=1
  for(let i=0;i<1150;i++) {
    const y=rng.range(318,720), width=rng.range(7,104)*(y-230)/450
    oval(c,rng.range(0,1280),y,width, rng.range(.4,2.9),i%2?'#07294629':'#a9e1ce30')
  }
  reflections(c,slot,0,false)
  cache.set(slot,surface)
  return surface
}
export function drawSky(c,s) {
  c.drawImage(landscape(timeSlotAt(s.clockMin)),0,0)
}
// Keep the long light streak on the cached lake. Only its highlights move.
function reflections(c,slot,t,moving) {
  const rng=createRandom(moving?62:61)
  const night=slot==='night'
  const count=moving?36:300
  for(let i=0;i<count;i++) {
    const depth=rng.next(), y=320+385*depth
    let x=i<count*.7?903:1096
    const width=1+depth*3, speed=Math.sin(2.2*t+i)
    x+=(rng.next()+rng.next()-1)*width*(i<count*.7?50:10)
    c.globalAlpha=(.82-.54*depth)*(.79+.21*speed)
    oval(c,x+speed*6,y+speed,width*rng.range(1,13),rng.range(.4,2.3),night?'#d4f1ff':i%3?'#ffcf68':'#fffcca')
  }
  c.globalAlpha=1
  for(let i=0;i<(moving?16:99);i++) {
    const y=rng.range(335,710), x=rng.range(250,1280)
    oval(c,x+Math.sin(i+t)*15,y+Math.cos(i+t)*2,rng.range(4,35),1.2,'#c1e9d456')
  }
}
export function drawWater(c,s) {
  reflections(c,timeSlotAt(s.clockMin),s.simTime,true)
  if(s.spotId==='pilings') for (const x of [955,1040,1136,1225]) {
    const y=372+(x-955)*.2
    box(c,x,y-68,22,70,'#382d32',4)
    box(c,x+2,y-67,5,65,'#96603e')
    oval(c,x+11,y-68,11,4,'#e8b565')
    oval(c,x+11,y+2,29,5,null,'#e6dabc96',2)
  }
}
