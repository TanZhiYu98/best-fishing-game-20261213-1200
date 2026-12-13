// A JSON-safe snapshot for deterministic browser play and replay comparisons.
import { timeSlotAt, formatClock } from '../core/dayClock.js'
import { journalCount } from '../sim/speciesJournal.js'
import { creelValue } from '../sim/creelLedger.js'
import { reach } from '../sim/castControl.js'

const round=n=>Math.round(n*1000)/1000
export function describeState(s) {
  const {fight:f,bite:b}=s
  return {
    coordinates:'1280 × 720, origin top left, x right and y down. Line distance in metres.',
    mode:s.journalOpen?'journal':s.mode, paused:s.paused||s.journalOpen,
    day:s.day, clock:formatClock(s.clockMin), slot:timeSlotAt(s.clockMin),
    spot:s.spotId, selected:s.selected, gear:{...s.gear}, baitStock:{...s.baitStock},
    marks:s.marks, seasonEarned:s.seasonEarned, today:creelValue(s),
    creel:s.creel.map(({catchId,speciesId,lengthCm,price})=>({catchId,speciesId,lengthCm,price})),
    pendingFish:s.pendingFish?{...s.pendingFish}:null,
    cast:{reach:round(reach(s.gear)),power:round(s.cast.power),distance:round(s.cast.distance)},
    bite:b?{phase:b.phase,remaining:round(b.remaining),nibble:b.dip>0}:null,
    fight:f?{speciesId:f.fish.speciesId,lengthCm:f.fish.lengthCm,distance:round(f.distance),
      tension:round(f.tension),stamina:round(f.stamina),phase:f.phase,cue:f.cue}:null,
    dayStats:{...s.dayStats}, favour:{...s.favour}, journalCount:journalCount(s),
    simTime:round(s.simTime), toast:s.toast?.text ?? null
  }
}
