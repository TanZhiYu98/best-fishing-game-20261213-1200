// Shared inks, type and small drawing primitives at 1280 by 720.
export const COLORS = {
  navy:'#14203a', hud:'rgba(20,32,58,.78)', gold:'#ffc94a', ivory:'#fff6da',
  ink:'#2a2a22', paper:'#e8e4cf', teal:'#15514d', red:'#b54d31',
  calm:'#8fd3b0', strain:'#f2b33d', snap:'#e5533c', foam:'#dcebe3'
}
export const FONTS = {
  display:'Georgia, "Palatino Linotype", "Book Antiqua", serif',
  ui:'"Trebuchet MS", "Segoe UI", system-ui, sans-serif'
}
const light = {
  dawn:['#6e6a9e','#f3b9a6','#e29394','#827c9e','#425575','#537f87'],
  day:['#6fa6c8','#cfe4ea','#acdae2','#6494a6','#355c75','#3f7f74'],
  dusk:['#2b3a67','#f0b46a','#ec8370','#a66172','#504567','#3f7f74'],
  night:['#0d1430','#24345e','#364071','#273460','#1b2648','#1c4655']
}
export const skyFor = slot => light[slot]
export const waterFor = slot => [light[slot][5],slot==='night'?'#0b1d31':'#0e3a3b']
export const cap = word => word[0].toUpperCase()+word.slice(1)
export function gradient(c,x,y,X,Y,...stops) {
  const g=c.createLinearGradient(x,y,X,Y)
  stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color))
  return g
}
export function path(c,d,fill,stroke,width=1) {
  const p = typeof d==='string' ? new Path2D(d) : d
  if (fill) { c.fillStyle=fill; c.fill(p) }
  if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(p) }
  return p
}
export function oval(c,x,y,rx,ry,color,stroke,w,angle=0) {
  const p=new Path2D()
  p.ellipse(x,y,rx,ry,angle,0,Math.PI*2)
  return path(c,p,color,stroke,w)
}
export function box(c,x,y,w,h,color,rad=0,border,line) {
  const p=new Path2D()
  p.roundRect(x,y,w,h,rad)
  return path(c,p,color,border,line)
}
export function label(c,word,x,y,size,fill=COLORS.ink,align='left',weight=600,face='ui',max=1280) {
  c.fillStyle=fill
  c.textAlign=align
  c.textBaseline='middle'
  c.font=weight+' '+size+'px '+FONTS[face]
  c.fillText(word,x,y,max)
}
export function button(c,hits,action,word,x,y,w,h=52,style='normal') {
  const active=style==='primary', disabled=style==='disabled'
  const fill=active?COLORS.gold:disabled?'#d6d2bd':COLORS.teal
  box(c,x,y+3,w,h,'#162f30',8)
  box(c,x,y,w,h,fill,8,'#153942',1.5)
  label(c,word,x+w/2,y+h/2,active?26:22,active||disabled?COLORS.navy:COLORS.ivory,'center',700,'ui',w-14)
  if (!disabled) hits.push({x,y,w,h,action,word})
}
export function parchment(c) {
  box(c,0,0,1280,720,COLORS.navy)
  box(c,12,12,1256,696,gradient(c,0,0,1270,720,'#d6c29b','#f9f0d1',COLORS.paper,'#ddc8a0'),14)
  box(c,23,23,1234,674,null,9,'#805f3b',2)
  box(c,28,28,1224,664,null,7,'#b89965')
  for (const x of [26,1254]) for(const y of [26,694]) {
    oval(c,x,y,9,9,COLORS.gold,COLORS.navy,2)
    oval(c,x,y,4,4,COLORS.teal)
  }
}
