// A short pluck or wash of noise, unlocked by the first gesture.
import { createRandom } from '../core/seededRandom.js'

export function createSounds(muted) {
  let audio, water
  function unlock() {
    if (muted || audio || !window.AudioContext) return
    audio=new AudioContext()
    water=audio.createBuffer(1,Math.floor(audio.sampleRate*.25),audio.sampleRate)
    const rng=createRandom(94)
    const samples=water.getChannelData(0)
    for(let i=0;i<samples.length;i++) samples[i]=rng.range(-1,1)
  }
  function play(event) {
    if(!audio) return
    const pitch={nibble:660,bite:1175,tick:140,snapped:210,coin:880,thrown:260}
    const spray=event==='splash'
    if (!spray && !pitch[event]) return
    const source=spray?audio.createBufferSource():audio.createOscillator()
    const now=audio.currentTime, end=now+(event==='tick' ? .038 : .25)
    if(spray) source.buffer=water
    else {
      source.frequency.value=pitch[event]
      source.frequency.exponentialRampToValueAtTime(pitch[event]*(event==='coin'?1.5:.65),end)
    }
    const gain=audio.createGain()
    gain.gain.setValueAtTime(event==='bite' ? .14 : .045,now)
    gain.gain.exponentialRampToValueAtTime(.0001,end)
    source.connect(gain).connect(audio.destination)
    source.start(now)
    source.stop(end)
  }
  return { unlock, play }
}
