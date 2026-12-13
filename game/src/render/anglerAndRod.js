// Rock ledge, scarf, planted boots and a rod flexing under load.
import { createRandom } from '../core/seededRandom.js'
import { path, box, oval, COLORS, gradient } from './palette.js'
import { pine } from './skyAndWater.js'

let ledge
function bank(c) {
  if (!ledge) {
    ledge=document.createElement('canvas')
    ledge.width=350
    ledge.height=720
    const rock=ledge.getContext('2d')
    rock.lineJoin=rock.lineCap='round'
    paintLedge(rock)
  }
  c.drawImage(ledge,0,0)
}
function paintLedge(c) {
  const rng=createRandom(324)
  pine(c,33,262,247,'#1a3041',rng)
  pine(c,85,280,150,'#253d44',rng)
  path(c,'M0 245L65 257L106 272L221 275L251 295L230 348L244 432L207 513L251 643L342 720H0Z','#132b34')
  path(c,'M0 250L130 273L223 277L249 296L205 313L105 292L28 340L0 334Z','#565051')
  path(c,'M248 297L214 379L194 335L149 313L209 318ZM235 425L193 523L197 429ZM212 569L287 686L211 654Z','#394049')
  path(c,'M0 247L93 259L121 267L220 273L246 286L182 283L139 291L65 265L0 270Z','#879042')
  path(c,'M0 247L120 266L205 270L238 278L125 273Z','#e4b34d')
  for(let i=0;i<85;i++) {
    const x=rng.range(0,141), y=252+x*.15
    path(c,'M'+x+' '+y+'q-1 -12 '+rng.range(-12,12)+' '+rng.range(-36,-4)+'l5 29',i%4?'#355239':'#c59735')
  }
  // A brass lantern hanging from the mooring post.
  box(c,87,194,13,75,'#432c29',3)
  path(c,'M88 205H129L97 224',null,'#3c302c',5)
  box(c,111,222,22,32,'#ffc238',4,'#17252b',3)
  path(c,'M112 221L122 211L135 222ZM108 251H136V257H108Z','#242526')
  path(c,'M122 206V214M122 223V251',null,'#242526',2)
  const light=c.createRadialGradient(122,238,1,122,238,42)
  light.addColorStop(0,'#fffad7')
  light.addColorStop(.26,'#ffcb5488')
  light.addColorStop(1,'#ffb00000')
  oval(c,122,238,42,42,light)
}
function angler(c, t) {
  const ink='#172232'
  path(c,'M163 223L173 232L159 263L171 269L169 276H139L145 260L145 225Z',ink)
  path(c,'M166 217L189 225L200 266L213 270V277H182L177 260L157 238Z','#232c37',ink,4)
  path(c,'M171 229L186 237L192 257L187 253Z','#545150')
  path(c,'M156 178Q183 167 190 190L192 231L139 237L144 207Z','#d9792e',ink,4)
  path(c,'M171 185L166 222L188 218L169 232L146 235L145 191Z','#863e29')
  path(c,'M162 174L174 142L194 150L193 157L200 166L192 167L189 178L175 180Z','#f5b253',ink,3)
  path(c,'M151 151L164 130L185 131L193 148L210 153Q205 161 145 154L136 149Z','#2b3937',ink,3)
  path(c,'M156 143L190 141L194 147L151 150Z','#db8c34')
  path(c,'M158 143Q140 116 128 126L151 138Z','#c54930',ink,1.5)
  path(c,'M153 155L179 156L176 164L183 174L195 170L188 189L161 176Z',ink)
  oval(c,188,160,2,2,ink)
  c.save()
  c.translate(164,177)
  c.rotate(.08*Math.sin(t*4))
  path(c,'M0 0Q-44 10 -62 -11L-54 3L-67 9Q-39 20 1 7Z','#d54431',ink,2)
  c.restore()
  path(c,'M154 172L187 180L177 190L151 181Z','#dc432e',ink,2)
  path(c,'M144 178L155 182L147 222L122 212L127 183Z','#667862',ink,4)
  path(c,'M125 195L148 200L150 185L128 181Z','#a39358',ink,2)
  path(c,'M181 188L198 201L222 189L229 197L201 217L174 205', '#e7a132',ink,4)
  path(c,'M176 202L199 214L223 195L216 193L199 205Z','#b85223')
  oval(c,227,192,7,7,'#f2bc74',ink,2)
}
export function drawBankAndAngler(c,s) {
  bank(c)
  const load=s.fight?.tension ?? (s.bite?.phase==='bite'?1:0)
  const wind=s.mode==='charging'?s.cast.power:0
  const x=303+load*63-wind*103, y=130+load*61-wind*32+Math.sin(s.simTime*2)*2
  const wood={willow:'#d79645',ash:'#ffdb83',heron:'#e1e9dd'}[s.gear.rod]
  const bow='M203 220Q'+(271-wind*42)+' '+(84-load*43)+' '+x+' '+y
  path(c,bow,null,'#111d32',6)
  path(c,bow,null,wood,2.3)
  oval(c,x,y,4,4,'#facd60','#15283e',2)
  oval(c,222,214,10,10,s.gear.reel==='tin'?'#b4b4ab':'#dda13e','#273342',4)
  angler(c,s.simTime)
  return { x,y }
}
export function drawLine(c,tip,end,tension) {
  const sag=80*Math.max(0,1-tension)
  const line=new Path2D()
  line.moveTo(tip.x,tip.y)
  line.quadraticCurveTo((end.x+tip.x)/2,(end.y+tip.y)/2+sag,end.x,end.y)
  const hue=tension>=.9?COLORS.snap:tension>=.6?COLORS.gold:'#dce6e0'
  path(c,line,null,'#182339cc',5)
  path(c,line,null,hue,2.7)
}

const reedBanks=new Map()
export function drawReeds(c,s) {
  const near=s.spotId==='reedbed'
  if (!reedBanks.has(near)) {
    const clump=document.createElement('canvas')
    clump.width=532
    clump.height=260
    const blades=clump.getContext('2d')
    blades.translate(-780,-480)
    blades.lineJoin=blades.lineCap='round'
    paintReeds(blades,near)
    reedBanks.set(near,clump)
  }
  c.save()
  c.translate(1160,720)
  c.rotate(.017*Math.sin(s.simTime))
  c.drawImage(reedBanks.get(near),-380,-240)
  c.restore()
}
function paintReeds(c,near) {
  const rng=createRandom(949)
  for (let i=0;i<55;i++) {
    const x=rng.range(near?912:1080,1310)
    const h=rng.range(32,155)*(x/1260)**4
    const sway=Math.sin(i)*4
    c.save()
    c.translate(x,733)
    c.rotate((x-1230)*.002+rng.range(-.27,.3))
    const ink=i%3?'#0e2c30':'#426348'
    path(c,'M0 0Q-14 -55 '+sway+' '+(-h)+'Q-4 -45 14 0',ink)
    if(i%6===0) {
      path(c,'M0 0L0 '+(-h-32),null,'#202f2a',3)
      box(c,-4,-h-28,9,34,'#b9652e',5,'#272e26',2)
    }
    c.restore()
  }
}
