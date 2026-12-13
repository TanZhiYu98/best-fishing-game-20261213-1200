// Separate exact scripted advances from the fractional time between paints.
export const STEP = 1 / 60

export function createLoop({ step, render, stepSeconds = STEP }) {
  let carry = 0
  function frame(elapsed) {
    carry += Math.min(0.25, elapsed)
    while (carry >= stepSeconds) {
      step(stepSeconds)
      carry -= stepSeconds
    }
    render()
  }
  function advance(seconds) {
    const count = Math.round(seconds / stepSeconds)
    for (let tick = 0; tick < count; tick++) step(stepSeconds)
    render()
  }
  return { frame, advance }
}
