// Minutes since midnight, with the last bell at eleven.
export const CLOSE = 23 * 60
export const SLOTS = ['dawn', 'day', 'dusk', 'night']
const boundaries = [480, 960, 1140, CLOSE]
export function timeSlotAt(minutes) {
  return SLOTS[boundaries.findIndex(end => end > minutes)] ?? 'night'
}
export function nextSlotStart(minutes) {
  return boundaries.find(end => end > minutes) ?? CLOSE
}
export function formatClock(minutes) {
  const padded = n => String(Math.floor(n)).padStart(2, '0')
  return padded(minutes / 60) + ':' + padded(minutes % 60)
}
