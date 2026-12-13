// Personal records include fish returned to the tarn.
export function recordLanding(state, fish) {
  const row = state.journal[fish.speciesId]
  const newBest = row.bestLen < fish.lengthCm
  row.count++
  if (newBest) row.bestLen = fish.lengthCm
  return { newBest }
}

export function journalCount(state) {
  return Object.values(state.journal).filter(row=>row.count>0).length
}
