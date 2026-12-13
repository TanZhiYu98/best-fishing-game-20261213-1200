// One reproducible stream for a season, independent streams for scenery.
export function createRandom(seed) {
  let word = seed >>> 0
  function next() {
    word = (word + 0x6d2b79f5) >>> 0
    let mix = Math.imul(word ^ word >>> 15, word | 1)
    mix ^= mix + Math.imul(mix ^ mix >>> 7, mix | 61)
    return ((mix ^ mix >>> 14) >>> 0) / 4294967296
  }
  function pickWeighted(weights) {
    let cursor = next() * Object.values(weights).reduce((a,b) => a+b, 0)
    for (const key in weights) {
      cursor -= weights[key]
      if (cursor < 0) return key
    }
    throw new RangeError('Empty distribution')
  }
  const range = (low, high) => low + next() * (high - low)
  return { next, range, int: (a,b) => Math.floor(range(a,b+1)), pickWeighted }
}
