// Connect the season, canvas and browser controls to the same fixed tick.
import { stepSession } from './sim/anglerSession.js'
import { createSeason } from './sim/seasonState.js'
import { createRenderer } from './render/sceneRenderer.js'
import { createInput } from './input/keyboardMouse.js'
import { createSounds } from './audio/soundCues.js'
import { stageScene } from './shots/stageScenes.js'
import { describeState } from './debug/describeState.js'
import { createLoop } from './core/fixedStepLoop.js'
import { SPECIES } from './data/fishSpecies.js'

const canvas = document.querySelector('#game')
const params = new URLSearchParams(location.search)
const shot = params.get('shot')
function nextSeed() {
  if (params.has('seed')) return Number(params.get('seed'))>>>0
  if (shot) return 7
  try {
    const n=(Number(localStorage.getItem('lanternmere'))+1)>>>0
    localStorage.setItem('lanternmere',String(n))
    return n
  } catch { return 7 }
}
const state=shot?stageScene(shot,nextSeed()):createSeason(nextSeed())
const renderer=createRenderer(canvas)
const sounds=createSounds(params.get('mute')==='1')
const announce=message=>{document.querySelector('#status').textContent=message}
const input=createInput(canvas,renderer,sounds.unlock,announce)
let lastView=''
function render() {
  const view=state.paused?'paused':state.journalOpen?'journal':state.mode
  if (view!==lastView) {
    lastView=view
    input.focus=null
    const fish=state.pendingFish
    if (view==='biteWindow') announce('Bite! Strike now')
    else if (view==='deciding') announce('Landed '+SPECIES[fish.speciesId].name+', '+fish.lengthCm+' cm')
    else announce(state.toast?.text ?? view)
  }
  renderer.draw(state,input)
}
const loop=createLoop({
  render,
  step(dt) {
    const events=stepSession(state,dt,{
      chargeHeld:input.held.charge,reelHeld:input.held.reel,presses:input.takePresses()
    })
    events.forEach(sounds.play)
  }
})
let manual=false
window.render_game_to_text=()=>JSON.stringify(describeState(state))
window.advanceTime=ms=>{
  manual=true
  loop.advance(ms/1000)
  return state.simTime
}
let previous
function frame(stamp) {
  if(manual) return
  loop.frame(previous===undefined?0:(stamp-previous)/1000)
  previous=stamp
  requestAnimationFrame(frame)
}
function exportCanvas() {
  const mode=params.get('capture')
  if(!mode) return
  canvas.style.width='1280px'
  const jpeg=canvas.toDataURL('image/jpeg',Number(params.get('q') ?? .9))
  if(mode==='download') {
    const link=document.createElement('a')
    link.download=shot+'.jpg'
    link.href=jpeg
    link.click()
  } else if(mode==='jpeg') {
    const out=document.createElement('pre')
    out.id='capture-data'
    out.hidden=true
    out.textContent=jpeg
    document.body.append(out)
  }
}
render()
if(shot) {
  render()
  window.__shotReady=true
  exportCanvas()
} else requestAnimationFrame(frame)
