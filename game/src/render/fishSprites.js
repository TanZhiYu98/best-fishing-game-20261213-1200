// Field-guide profiles in local coordinates, with the mouth fixed at the origin.
import { SPECIES } from '../data/fishSpecies.js'
import { path, gradient, oval } from './palette.js'

const edge='#172e32'
function fin(c,shape,color,veins) {
  path(c,shape,color,edge,2)
  if (veins) path(c,veins,null,'#5b361bae',1.4)
}
function bodyMarks(c,id) {
  if(id==='perchlet') {
    for(let i=0;i<5;i++) {
      c.save()
      c.translate(72+i*33,0)
      path(c,'M-16 -50Q-14 -3 0 23L13 -50','#223b2bd4')
      c.restore()
    }
  }
  if (id==='darter') path(c,'M30 -6Q150 -17 265 0Q150 -5 35 4','#244263')
  if (id==='trout') path(c,'M30 -7Q92 -21 261 0Q133 7 26 12','#da6869ca')
  if (id==='carp') for(let k=-250;k<260;k+=18) {
    path(c,'M'+k+' -50l92 100m-92 0l92 -100',null,'#432417a3',1.4)
  }
  if (id==='pike'||id==='trout') {
    for(let i=0;i<28;i++) {
      const x=64+i*6.7
      const y=-24+((i*17)%31)
      if (id==='pike') {
        oval(c,x,y,4.8,3.7,'#ffe889',null,0,-.5)
        oval(c,x+1,y+14,2.5,2,'#ffefa0')
      } else {
        oval(c,x,y,4,4,i%3?'#182e32':'#ffd45c',i%3?'#ddd39d':'#493311',1)
      }
    }
  }
  if(id==='sturgeon') for(let x=59;x<231;x+=16) {
    path(c,'M'+x+' -3l8 -12l8 11l-8 6Z','#e1d4b1',edge,1)
  }
}
function eel(c,shade) {
  const d='M0 0C5 -23 52 -17 82 -3C151 29 160 -56 233 -31Q277 -17 300 -36Q283 -8 230 -17C163 -28 167 55 69 13C31 1 3 23 0 0Z'
  path(c,d,shade?'#172c37':'#2e3540',edge,2)
  if (shade) return
  path(c,'M30 -9C160 33 142 -64 247 -26L233 -35C138 -72 152 22 30 -9','#9ebac1')
  path(c,'M3 4C50 0 60 7 88 15Q116 23 143 9',null,'#afc6c0',4)
  for(let i=0;i<12;i++) {
    const y=-9-16*Math.cos((i+3)*.54)
    oval(c,52+i*16,y,4,5,'#faf3b6')
    oval(c,54+i*16,y-2,4,5,'#2e3540')
  }
  oval(c,16,-4,4,4,'#f2c846',edge,2)
}
function tail(c,id,pose,finColor) {
  const deep=id==='sturgeon'
  const tailTip=deep?-62:-Math.min(46,20+SPECIES[id].ratio*78)
  c.save()
  c.translate(247,0)
  c.rotate(pose)
  const fork=id==='darter'?17:deep?25:34
  fin(c,'M-8 -7Q20 -13 53 '+tailTip+'Q48 -12 '+fork+' 0Q50 18 51 35Q21 16 -9 8Z',finColor,
    'M1 -5L42 -25M3 -1L36 -12M3 6L41 24M3 3L34 12')
  c.restore()
}
function profile(c,id,shade,finColor) {
  const sp=SPECIES[id], pike=id==='pike', deep=id==='sturgeon'
  const h=sp.ratio*300
  c.save()
  c.scale(1,h/60)
  const dorsal=pike||deep?'M179 -19Q201 -50 225 -46L235 -10Z':
    id==='perchlet'?'M63 -23L72 -42L77 -36L87 -51L91 -41L108 -55L111 -43L128 -51L129 -40L149 -48L160 -22Z':
    'M82 -22Q112 -50 148 -45L173 -19Z'
  fin(c,dorsal,finColor,pike?'M197 -21L207 -40M210 -18L220 -41M218 -21L228 -32':null)
  fin(c,'M167 15Q191 39 222 38L206 11Z',finColor,'M183 18L212 33M194 16L215 29')
  const outline=pike?'M0 0L28 -9Q46 -32 109 -30Q173 -29 238 -9L257 -7L258 8C206 8 161 38 75 28L26 15L1 9L22 6Z':
    deep?'M0 0L53 -24Q134 -43 254 -9L257 6L143 22Q64 34 36 10Z':
    'M0 0C31 -25 72 -38 146 -27Q207 -19 254 -5L253 7C190 10 152 38 80 27Q23 22 0 0Z'
  const paint=gradient(c,0,-30,0,30,'#132d32',sp.color,sp.color,id==='darter'?'#ecfbff':'#e6c96c','#fff1bf')
  const body=path(c,outline,shade?edge:paint,edge,2.7)
  if (!shade) {
    c.save()
    c.clip(body)
    bodyMarks(c,id)
    path(c,'M45 -19Q122 -43 230 -8',null,'#fff196a3',4)
    path(c,'M67 6Q164 -2 244 0',null,'#172f2a95',1)
    c.restore()
    path(c,'M55 -21Q80 1 56 21L49 17Q69 1 55 -21','#162d31')
    path(c,'M50 -17Q69 2 47 16',null,'#ecd968',2)
    if (pike) {
      path(c,'M0 1L35 4L52 14L31 11L0 7Z','#521f22')
      path(c,'M0 8L32 10L54 17Q39 26 0 13Z','#df833b',edge,2)
      path(c,'M10 2L13 7L16 3L19 7L22 4L26 8L30 4','#fff2c5')
    } else path(c,'M3 1L24 4',null,edge,2)
    if(id==='carp'||deep) for(let i=0;i<(deep?4:2);i++) {
      path(c,'M'+(13+i*7)+' 6q9 16 -6 27',null,edge,1.7)
    }
  }
  fin(c,'M72 8Q91 8 116 36Q85 38 72 8Z',finColor,'M78 13L106 32M80 12L98 31')
  c.restore()
  if (shade) return
  const eye=pike?40:deep?46:29
  oval(c,eye,-h*.136,8,8,'#ffce45',edge,2.3)
  oval(c,eye-1,-h*.136,5,5,'#0b1720')
  oval(c,eye-3,-h*.136-2,1.9,1.9,'#fffffb')
}

// Cache the stationary scale work at double resolution; the tail hinges independently.
const plates=new Map()
function bodyPlate(id,shadow,finColor) {
  const key=id+(shadow?'-shade':'')
  if(!plates.has(key)) {
    const canvas=document.createElement('canvas')
    canvas.width=540
    canvas.height=416
    const ink=canvas.getContext('2d')
    ink.scale(2,2)
    ink.translate(5,117)
    ink.lineJoin=ink.lineCap='round'
    profile(ink,id,shadow,finColor)
    plates.set(key,canvas)
  }
  return plates.get(key)
}
export function drawFish(c,id,x,y,length,angle=0,pose=0,shadow=false) {
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(length/300,length/300)
  c.lineJoin='round'
  const finColor=shadow?edge:id==='darter'||id==='sturgeon'?'#557685':id==='trout'?'#c0874c':'#dc7630'
  if (id==='eel') eel(c,shadow)
  else {
    tail(c,id,pose,finColor)
    if (length>=128 && angle!==0) c.drawImage(bodyPlate(id,shadow,finColor),-5,-117,270,208)
    else profile(c,id,shadow,finColor)
  }
  c.restore()
}
export function drawSilhouette(c,id,x,y,length,angle=0) {
  drawFish(c,id,x,y,length,angle,0,true)
}
