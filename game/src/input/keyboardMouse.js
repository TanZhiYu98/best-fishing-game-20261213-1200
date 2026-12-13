// Convert physical keys and scaled canvas hits into one-shot actions and holds.
const keys = {
  Space:'strike', Backspace:'cancel', KeyK:'keep', KeyR:'release', KeyS:'swap',
  KeyM:'chart', KeyJ:'journal', KeyP:'pause', Escape:'pause', Enter:'confirm',
  Digit1:{bait:'worm'}, Digit2:{bait:'dough'}, Digit3:{bait:'spinner'}, Digit4:{bait:'grub'}
}
export function createInput(canvas, renderer, gesture, announce) {
  const presses=[]
  const held={ reel:false, charge:false }
  const input={ held, canvasPoint:null, focus:null, takePresses:()=>presses.splice(0) }
  let pointer=false, space=false
  function refresh() {
    held.reel=held.charge=space||pointer
  }
  window.addEventListener('keydown',event=>{
    if(event.ctrlKey || event.altKey || event.metaKey) return
    const code=event.code
    if (code==='KeyF' && !event.repeat) {
      if (document.fullscreenElement) document.exitFullscreen()
      else document.documentElement.requestFullscreen()
      return
    }
    if (!(code in keys) && code!=='Tab') return
    event.preventDefault()
    if(event.repeat) return
    gesture()
    if(code==='Tab') {
      const options=renderer.buttons()
      if (!options.length) return
      const index=options.findIndex(b=>b.x===input.focus?.x && b.y===input.focus?.y)
      input.focus=options[(index+(event.shiftKey?-1:1)+options.length)%options.length]
      announce(input.focus.word)
      return
    }
    if(input.focus && (code==='Space'||code==='Enter')) presses.push(input.focus.action)
    else {
      if(code==='Space') space=true
      presses.push(keys[code])
    }
    input.focus=null
    refresh()
  })
  window.addEventListener('keyup',e=>{
    if (e.code==='Space') { space=false; refresh() }
  })
  function locate(e) {
    const rect=canvas.getBoundingClientRect()
    input.focus=null
    input.canvasPoint={x:(e.clientX-rect.left)*1280/rect.width,y:(e.clientY-rect.top)*720/rect.height}
  }
  canvas.addEventListener('pointermove',locate)
  canvas.addEventListener('pointerleave',()=>{input.canvasPoint=null})
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  canvas.addEventListener('pointerdown',e=>{
    gesture()
    locate(e)
    if (e.button===2) return presses.push('cancel')
    if (e.button!==0) return
    canvas.setPointerCapture(e.pointerId)
    const {x,y}=input.canvasPoint
    const hit=renderer.hitTest(x,y)
    pointer=!hit
    refresh()
    presses.push(hit ?? 'strike')
  })
  function lift() { pointer=false; refresh() }
  canvas.addEventListener('pointerup',lift)
  canvas.addEventListener('pointercancel',lift)
  window.addEventListener('blur',()=>{ space=false; lift() })
  return input
}
